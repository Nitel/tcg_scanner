import { parseCardNumber, type CardNumber } from './card-number';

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

const isCount = (value: unknown, minimum: number): value is number =>
  Number.isInteger(value) && (value as number) >= minimum;

/** Reads back a tally from untrusted data, such as storage. `undefined` when it is not one. */
export function parseTally(data: unknown): Tally | undefined {
  const { lines, unreadable } = (data ?? {}) as { lines?: unknown; unreadable?: unknown };
  if (!Array.isArray(lines) || !isCount(unreadable, 0)) return undefined;
  const parsed: TallyLine[] = [];
  for (const line of lines as { cardNumber?: unknown; quantity?: unknown }[]) {
    const cardNumber =
      typeof line?.cardNumber === 'string' ? parseCardNumber(line.cardNumber) : undefined;
    if (!cardNumber || !isCount(line.quantity, 1)) return undefined;
    parsed.push({ cardNumber, quantity: line.quantity });
  }
  return { lines: parsed, unreadable };
}
