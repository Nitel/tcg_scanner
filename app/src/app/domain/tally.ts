import { parseCardNumber, type CardNumber } from './card-number';
import type { Language } from './language';

/** What identifies a card in the tally: its number and its language. */
export interface CardKey {
  readonly cardNumber: CardNumber;
  readonly language: Language | undefined;
}

export interface TallyLine {
  readonly cardNumber: CardNumber;
  /** `undefined` when the language could not be told. Such cards are never merged with others. */
  readonly language: Language | undefined;
  readonly quantity: number;
}

/** Cards counted so far. Output categories are derived later, from the catalog (ADR 007). */
export interface Tally {
  /** Sorted by card number, then language (English, French, unknown). */
  readonly lines: readonly TallyLine[];
  readonly unreadable: number;
}

export const EMPTY_TALLY: Tally = { lines: [], unreadable: 0 };

const LANGUAGE_ORDER: readonly (Language | undefined)[] = ['en', 'fr', undefined];

/** `undefined` adds an unreadable card. */
export function addToTally(tally: Tally, card: CardKey | undefined): Tally {
  if (!card) return { ...tally, unreadable: tally.unreadable + 1 };
  const same = (line: TallyLine): boolean =>
    line.cardNumber === card.cardNumber && line.language === card.language;
  const quantity = tally.lines.find(same)?.quantity ?? 0;
  const lines = [
    ...tally.lines.filter((line) => !same(line)),
    { cardNumber: card.cardNumber, language: card.language, quantity: quantity + 1 },
  ];
  lines.sort(
    (a, b) =>
      a.cardNumber.localeCompare(b.cardNumber) ||
      LANGUAGE_ORDER.indexOf(a.language) - LANGUAGE_ORDER.indexOf(b.language),
  );
  return { ...tally, lines };
}

/** Adds `delta` copies to an existing line; the line disappears at zero. For manual corrections. */
export function changeQuantity(
  tally: Tally,
  cardNumber: CardNumber,
  language: Language | undefined,
  delta: number,
): Tally {
  const lines = tally.lines.flatMap((line) => {
    if (line.cardNumber !== cardNumber || line.language !== language) return [line];
    const quantity = line.quantity + delta;
    return quantity > 0 ? [{ ...line, quantity }] : [];
  });
  return { ...tally, lines };
}

export function changeUnreadable(tally: Tally, delta: number): Tally {
  return { ...tally, unreadable: Math.max(0, tally.unreadable + delta) };
}

export function totalCards(tally: Tally): number {
  return tally.lines.reduce((total, line) => total + line.quantity, tally.unreadable);
}

const isCount = (value: unknown, minimum: number): value is number =>
  Number.isInteger(value) && (value as number) >= minimum;

/**
 * Reads back a tally from untrusted data, such as storage. `undefined` when it is not one.
 * Lines saved before the language existed have none.
 */
export function parseTally(data: unknown): Tally | undefined {
  const { lines, unreadable } = (data ?? {}) as { lines?: unknown; unreadable?: unknown };
  if (!Array.isArray(lines) || !isCount(unreadable, 0)) return undefined;
  const parsed: TallyLine[] = [];
  for (const line of lines as Record<string, unknown>[]) {
    const cardNumber =
      typeof line?.['cardNumber'] === 'string' ? parseCardNumber(line['cardNumber']) : undefined;
    const language = line?.['language'] ?? undefined;
    if (
      !cardNumber ||
      !isCount(line['quantity'], 1) ||
      (language !== undefined && language !== 'en' && language !== 'fr')
    ) {
      return undefined;
    }
    parsed.push({ cardNumber, language, quantity: line['quantity'] });
  }
  return { lines: parsed, unreadable };
}
