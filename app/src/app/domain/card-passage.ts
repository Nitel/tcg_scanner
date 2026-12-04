import type { CardNumber } from './card-number';
import { addEvidence, decideLanguage, type Language, type LanguageEvidence } from './language';

/** A card to add to the tally. */
export interface CountedCard {
  readonly cardNumber: CardNumber;
  /** `undefined` when the texts read did not say enough (ADR 018). */
  readonly language: Language | undefined;
}

interface Reads {
  readonly cardNumber: CardNumber;
  readonly evidence: LanguageEvidence;
  readonly count: number;
}

/** Reads of a number allowed to wait for the language before counting it anyway. */
const MAX_READS_BEFORE_COUNTING = 3;

/**
 * Decides what to count while a card is in the zone (ADR 006, ADR 017, ADR 018): one card per
 * passage, plus another one each time a different number is read twice in a row (cards slid over
 * each other). A card is counted once its language is known, or after a few reads, or when it
 * leaves.
 */
export class CardPassage {
  private active = false;
  private counted: CardNumber | undefined;
  /** Number read, not counted yet because its language is still unclear. */
  private pending: Reads | undefined;
  /** Different number seen after the card was counted. */
  private change: Reads | undefined;

  get isCounted(): boolean {
    return this.counted !== undefined;
  }

  /** A card entered. Abandons a passage that was never ended. */
  start(): void {
    this.active = true;
    this.counted = undefined;
    this.pending = undefined;
    this.change = undefined;
  }

  /** Returns the card when this read adds one. */
  read(cardNumber: CardNumber, evidence: LanguageEvidence): CountedCard | undefined {
    if (!this.active) return undefined;
    return this.counted
      ? this.readChange(cardNumber, evidence)
      : this.readFirst(cardNumber, evidence);
  }

  private readFirst(cardNumber: CardNumber, evidence: LanguageEvidence): CountedCard | undefined {
    const reads = this.accumulate(this.pending, cardNumber, evidence);
    this.pending = reads;
    if (!decideLanguage(reads.evidence) && reads.count < MAX_READS_BEFORE_COUNTING)
      return undefined;
    return this.count(reads);
  }

  private readChange(cardNumber: CardNumber, evidence: LanguageEvidence): CountedCard | undefined {
    if (cardNumber === this.counted) {
      this.change = undefined;
      return undefined;
    }
    const reads = this.accumulate(this.change, cardNumber, evidence);
    this.change = reads;
    return reads.count >= 2 ? this.count(reads) : undefined;
  }

  private accumulate(
    previous: Reads | undefined,
    cardNumber: CardNumber,
    evidence: LanguageEvidence,
  ) {
    return previous?.cardNumber === cardNumber
      ? {
          cardNumber,
          evidence: addEvidence(previous.evidence, evidence),
          count: previous.count + 1,
        }
      : { cardNumber, evidence, count: 1 };
  }

  private count({ cardNumber, evidence }: Reads): CountedCard {
    this.counted = cardNumber;
    this.pending = undefined;
    this.change = undefined;
    return { cardNumber, language: decideLanguage(evidence) };
  }

  /**
   * The card left: the card still to count, `'unreadable'` when no number was read, or nothing
   * when it was already counted.
   */
  end(): CountedCard | 'unreadable' | undefined {
    if (!this.active) return undefined;
    this.active = false;
    if (this.counted) return undefined;
    const pending = this.pending;
    this.pending = undefined;
    return pending ? this.count(pending) : 'unreadable';
  }
}
