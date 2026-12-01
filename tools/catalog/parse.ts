// Parsing and assembly of the official card list (ADR 004). Pure functions, no network.
import { parseCardNumber } from '../../app/src/app/domain/card-number.ts';
import type { CardColor, CatalogCard, Rarity } from '../../app/src/app/domain/catalog-card.ts';

/** One block of a card list page: a base card or one of its variants. */
export interface ListEntry {
  readonly id: string;
  readonly rarity: string;
  readonly colors: readonly CardColor[];
}

const COLORS: Record<string, CardColor> = {
  Red: 'red',
  Green: 'green',
  Blue: 'blue',
  Purple: 'purple',
  Black: 'black',
  Yellow: 'yellow',
  Rouge: 'red',
  Vert: 'green',
  Bleu: 'blue',
  Violet: 'purple',
  Noir: 'black',
  Jaune: 'yellow',
};
const RARITIES: readonly string[] = ['SEC', 'SR', 'R', 'L', 'UC', 'C', 'P'];

const BLOCK = /<dl class="modalCol" id="([^"]+)">([\s\S]*?)<\/dl>/g;
const RARITY = /<div class="infoCol">\s*<span>[^<]*<\/span>\s*\|\s*<span>([^<]*)<\/span>/;
const COLOR = /<div class="color"><h3>[^<]*<\/h3>([^<]*)<\/div>/;

/** Throws as soon as the page does not look as expected: nothing is guessed. */
export function parseCardList(page: string): ListEntry[] {
  const entries = [...page.matchAll(BLOCK)].map(([, id = '', block = '']) => {
    const rarity = RARITY.exec(block)?.[1]?.trim();
    const colorText = COLOR.exec(block)?.[1]?.trim();
    if (!rarity || !colorText) throw new Error(`${id}: rarity or color not found`);
    const colors = colorText.split('/').map((name) => {
      const color = COLORS[name.trim()];
      if (!color) throw new Error(`${id}: unknown color "${name}"`);
      return color;
    });
    return { id, rarity, colors };
  });
  if (entries.length === 0) throw new Error('No card found: has the page structure changed?');
  return entries;
}

/** `OP18-001_p2` is a variant of `OP18-001`. */
const numberOf = (id: string): string => id.split('_')[0]!;

/** Numbers listed only through variants: their base rarity is in their own set's list. */
export function numbersWithoutBase(entries: readonly ListEntry[]): string[] {
  const base = new Set(entries.filter((entry) => !entry.id.includes('_')).map((e) => e.id));
  return [...new Set(entries.map((entry) => numberOf(entry.id)))].filter((n) => !base.has(n));
}

/**
 * One card per number of the set list. `originEntries` are the lists of the other sets, used for
 * the base rarity of numbers appearing only as variants.
 */
export function buildCards(
  setId: string,
  entries: readonly ListEntry[],
  originEntries: readonly ListEntry[],
): CatalogCard[] {
  const baseOf = (number: string): ListEntry | undefined =>
    entries.find((e) => e.id === number) ?? originEntries.find((e) => e.id === number);

  return [...new Set(entries.map((entry) => numberOf(entry.id)))].sort().map((number) => {
    const cardNumber = parseCardNumber(number);
    if (!cardNumber) throw new Error(`Unexpected card number "${number}"`);
    const base = baseOf(number);
    if (!base) throw new Error(`${number}: no base entry found`);
    if (!RARITIES.includes(base.rarity)) {
      throw new Error(`${number}: unexpected base rarity "${base.rarity}"`);
    }
    return { cardNumber, setId, colors: base.colors, rarity: base.rarity as Rarity };
  });
}

/** Compares two language versions of the same list, number by number. */
export function differences(first: readonly CatalogCard[], second: readonly CatalogCard[]) {
  const describe = (card: CatalogCard): string => `${card.rarity} ${card.colors.join('/')}`;
  const others = new Map(second.map((card) => [card.cardNumber, describe(card)]));
  const numbers = new Set(first.map((card) => card.cardNumber));
  return [
    ...first.flatMap((card) => {
      const other = others.get(card.cardNumber);
      if (!other) return [`${card.cardNumber}: missing from the second list`];
      return other === describe(card) ? [] : [`${card.cardNumber}: ${describe(card)} / ${other}`];
    }),
    ...second
      .filter((card) => !numbers.has(card.cardNumber))
      .map((card) => `${card.cardNumber}: missing from the first list`),
  ];
}

/** Series id of a set in the page's series selector, found by its `[OP-17]` like label. */
export function seriesIdFor(page: string, prefix: string): string {
  const label = `[${prefix.slice(0, 2)}-${prefix.slice(2)}]`;
  for (const [, id, text = ''] of page.matchAll(
    /<option value="(\d+)"[^>]*>([\s\S]*?)<\/option>/g,
  )) {
    if (text.includes(label)) return id!;
  }
  throw new Error(`No series found for ${label}`);
}
