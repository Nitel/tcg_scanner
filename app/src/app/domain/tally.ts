import type { CardNumber } from './card-number';

export interface TallyLine {
  readonly cardNumber: CardNumber;
  readonly quantity: number;
}

/** Cards counted so far. Output categories are derived later, from the catalog (ADR 007). */
export interface Tally {
  /** Sorted by card number. */
  readonly lines: readonly TallyLine[];
  readonly unreadable: number;
}

export const EMPTY_TALLY: Tally = { lines: [], unreadable: 0 };

/** `undefined` adds an unreadable card. */
export function addToTally(tally: Tally, cardNumber: CardNumber | undefined): Tally {
  if (!cardNumber) return { ...tally, unreadable: tally.unreadable + 1 };
  const quantity = tally.lines.find((line) => line.cardNumber === cardNumber)?.quantity ?? 0;
  const others = tally.lines.filter((line) => line.cardNumber !== cardNumber);
  const lines = [...others, { cardNumber, quantity: quantity + 1 }].sort((a, b) =>
    a.cardNumber.localeCompare(b.cardNumber),
  );
  return { ...tally, lines };
}

export function totalCards(tally: Tally): number {
  return tally.lines.reduce((total, line) => total + line.quantity, tally.unreadable);
}
