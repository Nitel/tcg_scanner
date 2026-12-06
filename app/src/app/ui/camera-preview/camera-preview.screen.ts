import {
  Component,
  ElementRef,
  OnDestroy,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { CameraPreview, type PreviewState } from '../../application/camera-preview';
import {
  CardReading,
  INITIAL_READING_STATE,
  type ReadingState,
} from '../../application/card-reading';
import { CardScan, INITIAL_SCAN_STATE, type ScanState } from '../../application/card-scan';
import {
  EvalCapture,
  INITIAL_CAPTURE_STATE,
  type EvalCaptureState,
} from '../../application/eval-capture';
import { exportTally, type ExportFormat } from '../../application/export-session';
import type { CameraFailure } from '../../application/ports/camera.port';
import {
  INITIAL_SESSION_STATE,
  TallySession,
  type TallySessionState,
} from '../../application/tally-session';
import type { Catalog } from '../../domain/catalog';
import type { Language } from '../../domain/language';
import { buildProgress, GROWING_SETS, percentOwned } from '../../domain/progress';
import { totalCards } from '../../domain/tally';
import { CAMERA_PORT } from '../camera.token';
import { CARD_DETECTOR_PORT } from '../card-detector.token';
import { cardDetails } from '../card-details';
import { CATALOG_PORT } from '../catalog.token';
import { EXPORT_PORT } from '../export.token';
import { OCR_PORT } from '../ocr.token';
import { PHOTO_STORE_PORT } from '../photo-store.token';
import { SESSION_STORAGE_PORT } from '../session-storage.token';

const LANGUAGE_LABELS: Record<Language, string> = { en: 'EN', fr: 'FR' };

/** Unknown language: shown with a question mark. */
export const languageLabel = (language: Language | undefined): string =>
  language ? LANGUAGE_LABELS[language] : '?';

const FAILURE_MESSAGES: Record<CameraFailure, string> = {
  'permission-denied':
    'Accès à la caméra refusé. Autorisez la caméra dans les paramètres de l’application, puis réessayez.',
  unavailable: 'Caméra indisponible : absente ou utilisée par une autre application.',
  unknown: 'Impossible de démarrer la caméra.',
};

@Component({
  selector: 'app-camera-preview',
  templateUrl: './camera-preview.screen.html',
  styleUrl: './camera-preview.screen.scss',
  host: { '(document:visibilitychange)': 'onVisibilityChange()' },
})
export class CameraPreviewScreen implements OnDestroy {
  private readonly previewHost = viewChild.required<ElementRef<HTMLElement>>('previewHost');
  protected readonly state = signal<PreviewState>({ status: 'stopped' });
  private readonly camera = inject(CAMERA_PORT);
  private readonly detector = inject(CARD_DETECTOR_PORT);
  protected readonly captureState = signal<EvalCaptureState>(INITIAL_CAPTURE_STATE);
  private readonly capture = new EvalCapture(
    this.camera,
    this.detector,
    inject(PHOTO_STORE_PORT),
    (state) => this.captureState.set(state),
  );
  /** `null` while loading, `undefined` when there is none. */
  private readonly catalog = signal<Catalog | null | undefined>(null);
  protected readonly catalogMissing = computed(() => this.catalog() === undefined);
  private readonly exporter = inject(EXPORT_PORT);
  protected readonly exportFailed = signal(false);
  protected readonly currentCard = computed(() => {
    const catalog = this.catalog();
    const cardNumber = this.readingState().cardNumber;
    return catalog && cardNumber ? cardDetails(catalog, cardNumber) : undefined;
  });
  protected readonly lines = computed(() => {
    const catalog = this.catalog();
    return this.tally().lines.map((line) => ({
      ...line,
      details: catalog ? cardDetails(catalog, line.cardNumber) : undefined,
    }));
  });
  protected readonly languageLabel = languageLabel;
  protected readonly percentOwned = percentOwned;
  protected readonly isGrowing = (setId: string): boolean => GROWING_SETS.includes(setId);
  protected readonly progress = computed(() => {
    const catalog = this.catalog();
    return catalog ? buildProgress(this.tally(), catalog) : [];
  });
  protected readonly sessionState = signal<TallySessionState>(INITIAL_SESSION_STATE);
  private readonly session = new TallySession(inject(SESSION_STORAGE_PORT), (state) =>
    this.sessionState.set(state),
  );
  protected readonly tally = computed(() => this.sessionState().tally);
  protected readonly total = computed(() => totalCards(this.tally()));
  protected readonly readingState = signal<ReadingState>(INITIAL_READING_STATE);
  private readonly reading = new CardReading(
    this.camera,
    this.detector,
    inject(OCR_PORT),
    (state) => this.readingState.set(state),
    (card) => void this.session.add(card),
  );
  protected readonly scanState = signal<ScanState>(INITIAL_SCAN_STATE);
  private readonly scan = new CardScan(this.detector, (state) => {
    this.scanState.set(state);
    void this.capture.handleScan(state);
    void this.reading.handleScan(state);
  });
  private readonly preview = new CameraPreview(
    this.camera,
    (state) => {
      this.state.set(state);
      if (state.status !== 'running') this.scan.interrupt();
    },
    (frame) => this.scan.handleFrame(frame),
  );

  constructor() {
    void this.session.restore();
    void inject(CATALOG_PORT)
      .load()
      .then((catalog) => this.catalog.set(catalog));
  }

  protected readonly isActive = computed(() => {
    const { status } = this.state();
    return status === 'starting' || status === 'running';
  });
  protected readonly failureMessage = computed(() => {
    const state = this.state();
    return state.status === 'failed' ? FAILURE_MESSAGES[state.reason] : undefined;
  });
  protected readonly stats = computed(() => {
    const state = this.state();
    return state.status === 'running' ? state.stats : undefined;
  });

  /** Aiming zone as CSS percentages of the preview. */
  protected readonly zoneStyle = computed(() => {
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

  protected toggleCapture(event: Event): void {
    this.capture.setEnabled((event.target as HTMLInputElement).checked);
  }

  protected async exportFile(format: ExportFormat): Promise<void> {
    const catalog = this.catalog();
    if (!catalog) return;
    this.exportFailed.set(false);
    try {
      await exportTally(format, this.tally(), catalog, this.exporter);
    } catch {
      this.exportFailed.set(true);
    }
  }

  protected resetTally(): void {
    if (window.confirm('Effacer toutes les cartes comptées ?')) void this.session.reset();
  }

  protected calibrate(): void {
    this.scan.calibrate();
  }

  protected start(): void {
    void this.preview.start(this.previewHost().nativeElement);
  }

  protected stop(): void {
    void this.preview.stop();
  }

  protected onVisibilityChange(): void {
    void (document.hidden ? this.preview.suspend() : this.preview.resume());
  }

  ngOnDestroy(): void {
    void this.preview.stop();
  }
}
