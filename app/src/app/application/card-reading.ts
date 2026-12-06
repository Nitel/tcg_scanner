import { findCardNumbers, type CardNumber } from '../domain/card-number';
import { CardPassage, type CountedCard } from '../domain/card-passage';
import { DEFAULT_PRESENCE_SETTINGS } from '../domain/card-presence';
import { languageEvidence, type Language } from '../domain/language';
import type { ScanState } from './card-scan';
import { expandArea } from './crop-frame';
import type { CameraPort } from './ports/camera.port';
import type { CardDetectorPort } from './ports/card-detector.port';
import type { OcrPort } from './ports/ocr.port';

export interface ReadingState {
  /** Number last counted for the last card that entered the zone. */
  readonly cardNumber: CardNumber | undefined;
  readonly language: Language | undefined;
  readonly attempts: number;
  /** Duration of the last attempt, image capture included. */
  readonly lastAttemptMs: number | undefined;
  /** The last attempt could not run at all. */
  readonly failed: boolean;
}

export const INITIAL_READING_STATE: ReadingState = {
  cardNumber: undefined,
  language: undefined,
  attempts: 0,
  lastAttemptMs: undefined,
  failed: false,
};

/** Image sent to the OCR: the zone and a margin, halved (best setting of ADR 008). */
const MARGIN = 0.1;
const SCALE = 0.5;
/** Once counted, the card is still checked, less often, in case another one slid over it. */
const RECHECK_MS = 300;

/**
 * Reads the card lying still in the zone and reports each card to count: a number, or
 * `undefined` for a card that left unread (ADR 006, ADR 017).
 */
export class CardReading {
  private state = INITIAL_READING_STATE;
  private readonly passage = new CardPassage();
  /** Scan counters already handled. */
  private entries = 0;
  private exits = 0;
  /** Identifies the current passage, to drop late results. */
  private generation = 0;
  private lastAttemptEnd = 0;
  private present = false;
  private busy = false;

  constructor(
    private readonly camera: Pick<CameraPort, 'captureArea'>,
    private readonly detector: Pick<CardDetectorPort, 'zoneFor'>,
    private readonly ocr: OcrPort,
    private readonly onState: (state: ReadingState) => void,
    /** `attempts`: reads tried since the card entered. */
    private readonly onCard: (card: CountedCard | undefined, attempts: number) => void,
    private readonly now: () => number = () => performance.now(),
  ) {}

  /** To call on every scan state. Resolves once a triggered attempt is over. */
  async handleScan(scan: ScanState): Promise<void> {
    this.present = scan.cardPresent;
    // The scan counters restart on calibration.
    if (scan.entries < this.entries || scan.exits < this.exits) {
      this.entries = 0;
      this.exits = 0;
    }
    if (scan.exits > this.exits) {
      this.exits = scan.exits;
      const ended = this.passage.end();
      if (ended) this.onCard(ended === 'unreadable' ? undefined : ended, this.state.attempts);
      if (ended && ended !== 'unreadable') {
        this.emit({ ...this.state, cardNumber: ended.cardNumber, language: ended.language });
      }
    }
    if (scan.entries > this.entries) {
      this.entries = scan.entries;
      this.generation++;
      this.passage.start();
      this.emit(INITIAL_READING_STATE);
    }
    const still =
      (scan.observation?.motion ?? Infinity) <= DEFAULT_PRESENCE_SETTINGS.maxStableMotion;
    const tooSoon = this.passage.isCounted && this.now() - this.lastAttemptEnd < RECHECK_MS;
    if (!this.present || !still || this.busy || tooSoon) return;

    this.busy = true;
    try {
      await this.attempt(this.generation);
    } finally {
      this.busy = false;
      this.lastAttemptEnd = this.now();
    }
  }

  private async attempt(generation: number): Promise<void> {
    const start = this.now();
    let lines: readonly string[];
    try {
      const image = await this.camera.captureArea((width, height) => {
        const zone = this.detector.zoneFor(width, height);
        return expandArea(zone, MARGIN, width, height);
      }, SCALE);
      if (!image) return;
      lines = await this.ocr.recognizeText(image);
    } catch {
      if (generation === this.generation) this.emit({ ...this.state, failed: true });
      return;
    }
    // The card left or was replaced while reading: the text may belong to another image.
    if (generation !== this.generation || !this.present) return;

    const text = lines.join('\n');
    // Look-alike characters are corrected (`EBO5` for `EB05`); several different numbers would be
    // a guess, so the attempt counts for nothing.
    const numbers = findCardNumbers(text, { correctConfusions: true });
    const counted =
      numbers.length === 1 ? this.passage.read(numbers[0]!, languageEvidence(text)) : undefined;
    if (counted) this.onCard(counted, this.state.attempts + 1);
    this.emit({
      cardNumber: counted?.cardNumber ?? this.state.cardNumber,
      language: counted ? counted.language : this.state.language,
      attempts: this.state.attempts + 1,
      lastAttemptMs: Math.round(this.now() - start),
      failed: false,
    });
  }

  private emit(state: ReadingState): void {
    this.state = state;
    this.onState(state);
  }
}
