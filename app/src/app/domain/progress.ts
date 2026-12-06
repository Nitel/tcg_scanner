import type { CardNumber } from './card-number';
import type { Catalog } from './catalog';
import type { Tally } from './tally';

/** How much of a set is owned: distinct card numbers, whatever the language. */
export interface SetProgress {
  readonly setId: string;
  readonly owned: number;
  readonly total: number;
  /** Numbers of the set not counted yet, in order. */
  readonly missing: readonly CardNumber[];
}

/** Promotions keep coming out: their total is only the current one. */
export const GROWING_SETS: readonly string[] = ['P'];

export const percentOwned = ({ owned, total }: SetProgress): number =>
  total === 0 ? 0 : Math.round((owned * 100) / total);

/** Progress of every set of which at least one card was counted (ADR 019). */
export function buildProgress(tally: Tally, catalog: Catalog): SetProgress[] {
  const owned = new Set(tally.lines.map((line) => line.cardNumber));
  const sets = new Map<string, CardNumber[]>();
  for (const card of catalog.values()) {
    sets.set(card.setId, [...(sets.get(card.setId) ?? []), card.cardNumber]);
  }
  const inSet = (setId: string): CardNumber[] => (sets.get(setId) ?? []).sort();

  return [...sets.keys()]
    .filter((setId) => inSet(setId).some((number) => owned.has(number)))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .map((setId) => {
      const numbers = inSet(setId);
      return {
        setId,
        owned: numbers.filter((number) => owned.has(number)).length,
        total: numbers.length,
        missing: numbers.filter((number) => !owned.has(number)),
      };
    });
}
