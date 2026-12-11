import { Injectable, computed, inject, signal } from '@angular/core';
import { CameraPreview, type PreviewState } from '../application/camera-preview';
import { CardReading, INITIAL_READING_STATE, type ReadingState } from '../application/card-reading';
import { CardScan, INITIAL_SCAN_STATE, type ScanState } from '../application/card-scan';
import { CountJournal } from '../application/count-journal';
import {
  EvalCapture,
  INITIAL_CAPTURE_STATE,
  type EvalCaptureState,
} from '../application/eval-capture';
import { exportTally, type ExportFormat } from '../application/export-session';
import {
  INITIAL_SESSION_STATE,
  TallySession,
  type TallySessionState,
} from '../application/tally-session';
import type { CardNumber } from '../domain/card-number';
import type { Catalog } from '../domain/catalog';
import type { JournalEntry } from '../domain/journal';
import { buildExportRows, csvLines } from '../domain/export';
import type { Language } from '../domain/language';
import { buildProgress } from '../domain/progress';
import { totalCards } from '../domain/tally';
import { CAMERA_PORT } from './camera.token';
import { CARD_DETECTOR_PORT } from './card-detector.token';
import { cardDetails } from './card-details';
import { CATALOG_PORT } from './catalog.token';
import { EXPORT_PORT } from './export.token';
import { JOURNAL_PORT } from './journal.token';
import { describeEntry, FAILURE_MESSAGES } from './labels';
import { OCR_PORT } from './ocr.token';
import { PHOTO_STORE_PORT } from './photo-store.token';
import { SESSION_STORAGE_PORT } from './session-storage.token';

const UNREADABLE_FLASH_MS = 3000;

/**
 * State shared by every screen: the camera, the reading, the tally, the catalog and the export.
 * It only wires application classes to signals; the rules live in `domain` and `application`.
 */
@Injectable({ providedIn: 'root' })
export class ScannerStore {
  private readonly camera = inject(CAMERA_PORT);
  private readonly detector = inject(CARD_DETECTOR_PORT);
  private readonly exporter = inject(EXPORT_PORT);

  readonly previewState = signal<PreviewState>({ status: 'stopped' });
  readonly scanState = signal<ScanState>(INITIAL_SCAN_STATE);
  readonly readingState = signal<ReadingState>(INITIAL_READING_STATE);
  readonly captureState = signal<EvalCaptureState>(INITIAL_CAPTURE_STATE);
  readonly sessionState = signal<TallySessionState>(INITIAL_SESSION_STATE);
  /** `sharing` lasts while the system share menu is open. */
  readonly exportState = signal<'idle' | 'sharing' | 'failed'>('idle');
  /** A card has just left without being read: shown for a few seconds. */
  readonly unreadableFlash = signal(false);
  private flashTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly journalEntries = signal<readonly JournalEntry[]>([]);
  /** `null` while loading, `undefined` when there is none. */
  private readonly catalog = signal<Catalog | null | undefined>(null);

  private readonly capture = new EvalCapture(
    this.camera,
    this.detector,
    inject(PHOTO_STORE_PORT),
    (state) => this.captureState.set(state),
  );
  private readonly session = new TallySession(inject(SESSION_STORAGE_PORT), (state) =>
    this.sessionState.set(state),
  );
  private readonly journal = new CountJournal(inject(JOURNAL_PORT), (entries) =>
    this.journalEntries.set(entries),
  );
  private readonly reading = new CardReading(
    this.camera,
    this.detector,
    inject(OCR_PORT),
    (state) => this.readingState.set(state),
    (card, attempts) => {
      void this.session.add(card);
      this.journal.recordCard(card, attempts);
      if (!card) this.flashUnreadable();
    },
  );
  private readonly scan = new CardScan(this.detector, (state) => {
    this.scanState.set(state);
    void this.capture.handleScan(state);
    void this.reading.handleScan(state);
  });
  private readonly preview = new CameraPreview(
    this.camera,
    (state) => {
      this.previewState.set(state);
      if (state.status !== 'running') this.scan.interrupt();
    },
    (frame) => this.scan.handleFrame(frame),
  );

  readonly tally = computed(() => this.sessionState().tally);
  readonly total = computed(() => totalCards(this.tally()));
  readonly catalogMissing = computed(() => this.catalog() === undefined);
  readonly catalogSummary = computed(() => {
    const catalog = this.catalog();
    if (!catalog) return undefined;
    return { cards: catalog.size, sets: new Set([...catalog.values()].map((c) => c.setId)).size };
  });
  /** The CSV file as it will be written, one line per entry, for the export preview. */
  readonly exportPreview = computed(() => {
    const catalog = this.catalog();
    return catalog && this.total() > 0 ? csvLines(buildExportRows(this.tally(), catalog)) : [];
  });
  readonly isCameraActive = computed(() => {
    const { status } = this.previewState();
    return status === 'starting' || status === 'running';
  });
  readonly cameraFailure = computed(() => {
    const state = this.previewState();
    return state.status === 'failed' ? FAILURE_MESSAGES[state.reason] : undefined;
  });
  readonly stats = computed(() => {
    const state = this.previewState();
    return state.status === 'running' ? state.stats : undefined;
  });
  readonly currentCard = computed(() => {
    const catalog = this.catalog();
    const cardNumber = this.readingState().cardNumber;
    return catalog && cardNumber ? cardDetails(catalog, cardNumber) : undefined;
  });
  /** The tally lines with what the catalog knows about each card. */
  readonly lines = computed(() => {
    const catalog = this.catalog();
    return this.tally().lines.map((line) => ({
      ...line,
      details: catalog ? cardDetails(catalog, line.cardNumber) : undefined,
    }));
  });
  readonly progress = computed(() => {
    const catalog = this.catalog();
    return catalog ? buildProgress(this.tally(), catalog) : [];
  });
  /** The latest journal entries first, as lines to read. */
  readonly journalLines = computed(() =>
    this.journalEntries()
      .slice(-20)
      .reverse()
      .map((entry) => describeEntry(entry)),
  );
  /** Aiming zone as CSS percentages of the preview. */
  readonly zoneStyle = computed(() => {
    const stats = this.stats();
    if (!stats) return undefined;
    const zone = this.detector.zoneFor(stats.width, stats.height);
    const percent = (value: number, total: number): string => `${(value * 100) / total}%`;
    return {
      left: percent(zone.x, stats.width),
      top: percent(zone.y, stats.height),
      width: percent(zone.width, stats.width),
      height: percent(zone.height, stats.height),
    };
  });

  constructor() {
    void this.session.restore();
    void inject(CATALOG_PORT)
      .load()
      .then((catalog) => this.catalog.set(catalog));
  }

  private flashUnreadable(): void {
    clearTimeout(this.flashTimer);
    this.unreadableFlash.set(true);
    this.flashTimer = setTimeout(() => this.unreadableFlash.set(false), UNREADABLE_FLASH_MS);
  }

  startCamera(host: HTMLElement): void {
    void this.preview.start(host);
  }

  stopCamera(): void {
    void this.preview.stop();
  }

  /** The app goes to the background: the camera is released and comes back with it. */
  suspendCamera(): void {
    void this.preview.suspend();
  }

  resumeCamera(): void {
    void this.preview.resume();
  }

  calibrate(): void {
    this.scan.calibrate();
  }

  setCaptureEnabled(enabled: boolean): void {
    this.capture.setEnabled(enabled);
  }

  async exportFile(format: ExportFormat): Promise<void> {
    const catalog = this.catalog();
    if (!catalog) return;
    this.exportState.set('sharing');
    try {
      await exportTally(format, this.tally(), catalog, this.exporter);
      this.exportState.set('idle');
    } catch {
      this.exportState.set('failed');
    }
  }

  correct(cardNumber: CardNumber, language: Language | undefined, delta: number): void {
    void this.session.adjust(cardNumber, language, delta);
    this.journal.recordCorrection(cardNumber, language, delta);
  }

  correctUnreadable(delta: number): void {
    void this.session.adjustUnreadable(delta);
    this.journal.recordCorrection(undefined, undefined, delta);
  }

  /** Erases the tally. Asking for confirmation is up to the screen. */
  resetTally(): void {
    void this.session.reset();
  }
}
