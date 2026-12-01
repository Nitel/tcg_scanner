import type { CardNumber } from './card-number';

/**
 * Decides what to count while a card is in the zone (ADR 006, ADR 017): one card per passage,
 * plus another one each time a different number is read twice in a row (cards slid over each
 * other).
 */
export class CardPassage {
  private active = false;
  private counted: CardNumber | undefined;
  private candidate: CardNumber | undefined;

  /** A card entered. Abandons a passage that was never ended. */
  start(): void {
    this.active = true;
    this.counted = undefined;
    this.candidate = undefined;
  }

  /** Returns the number when this read adds a card. */
  read(cardNumber: CardNumber): CardNumber | undefined {
    if (!this.active) return undefined;
    if (cardNumber === this.counted) {
      this.candidate = undefined;
      return undefined;
    }
    if (this.counted && cardNumber !== this.candidate) {
      this.candidate = cardNumber;
      return undefined;
    }
    this.counted = cardNumber;
    this.candidate = undefined;
    return cardNumber;
  }

  /** The card left. `true` when it must be counted as unreadable. */
  end(): boolean {
    const unreadable = this.active && !this.counted;
    this.active = false;
    return unreadable;
  }
}
