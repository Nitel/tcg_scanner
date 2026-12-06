// Parsing and assembly of the official card lists (ADR 004, ADR 019). Pure functions, no network.
import { parseCardNumber } from '../../app/src/app/domain/card-number.ts';
import type { CardColor, CatalogCard, Rarity } from '../../app/src/app/domain/catalog-card.ts';

/** One block of a card list page: a base card or one of its variants. */
export interface ListEntry {
  readonly id: string;
  readonly rarity: string;
  readonly colors: readonly CardColor[];
}

/** A product list (booster, deck, promotions…) and the cards it contains. */
export interface ProductList {
  /** `OP18`, `EB05`, `PRB02`, `ST34`, `OP15-EB04`, `PROMO`, `OTHER`. */
  readonly product: string;
  readonly entries: readonly ListEntry[];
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

/** The series offered by the page's selector, with their label. */
export function listSeries(page: string): { id: string; label: string }[] {
  const select = /<select name="series"[\s\S]*?<\/select>/.exec(page)?.[0] ?? '';
  const series = [...select.matchAll(/<option value="(\d+)"[^>]*>([\s\S]*?)<\/option>/g)].map(
    ([, id = '', label = '']) => ({
      id,
      label: label
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
    }),
  );
  if (series.length === 0) throw new Error('No series found: has the page structure changed?');
  return series;
}

/** `[OP-18]` gives `OP18`, `[OP15-EB04]` stays as it is; promotions and others have no code. */
export function productCode(label: string): string {
  const code = [...label.matchAll(/\[([^\]]+)\]/g)].at(-1)?.[1];
  if (code) return code.replace(/^([A-Z]+)-(\d+)$/, '$1$2');
  if (/promotion/i.test(label)) return 'PROMO';
  if (/other product/i.test(label)) return 'OTHER';
  throw new Error(`No product code in "${label}"`);
}

/** `OP17-119_p2` is a variant of `OP17-119`. */
const numberOf = (id: string): string => id.split('_')[0]!;

/** Set a card comes from: `OP17-119` is `OP17`, promotions `P-001` are `P`. */
export function setOf(cardNumber: string): string {
  return cardNumber.split('-')[0]!;
}

const sameData = (a: ListEntry, b: ListEntry): boolean =>
  a.rarity === b.rarity && a.colors.join() === b.colors.join();

/**
 * One card per number found in any list. Rarity and colors come from the base entry (the one
 * without a variant suffix); the products are every list containing the number. Whatever cannot be
 * settled is returned in `problems`, never guessed.
 */
export function buildCatalog(lists: readonly ProductList[]): {
  cards: CatalogCard[];
  problems: string[];
} {
  const found = new Map<string, { bases: ListEntry[]; products: Set<string> }>();
  for (const { product, entries } of lists) {
    for (const entry of entries) {
      const number = numberOf(entry.id);
      const item = found.get(number) ?? { bases: [], products: new Set() };
      item.products.add(product);
      if (entry.id === number) item.bases.push(entry);
      found.set(number, item);
    }
  }

  const cards: CatalogCard[] = [];
  const problems: string[] = [];
  for (const [number, { bases, products }] of [...found].sort(([a], [b]) => a.localeCompare(b))) {
    const cardNumber = parseCardNumber(number);
    const first = bases[0];
    if (!cardNumber) problems.push(`${number}: unexpected card number`);
    else if (!first) problems.push(`${number}: no base entry in any list`);
    else if (bases.some((base) => !sameData(base, first))) {
      problems.push(
        `${number}: lists disagree (${bases.map((b) => `${b.rarity} ${b.colors}`).join(' / ')})`,
      );
    } else if (!RARITIES.includes(first.rarity)) {
      problems.push(`${number}: unexpected base rarity "${first.rarity}"`);
    } else {
      cards.push({
        cardNumber,
        setId: setOf(number),
        colors: first.colors,
        rarity: first.rarity as Rarity,
        products: [...products].sort(),
      });
    }
  }
  return { cards, problems };
}

/** Differences between the catalog and another list (for instance the French one). */
export function compareWithList(cards: readonly CatalogCard[], entries: readonly ListEntry[]) {
  const known = new Map(cards.map((card) => [card.cardNumber as string, card]));
  return entries
    .filter((entry) => entry.id === numberOf(entry.id))
    .flatMap((entry) => {
      const card = known.get(entry.id);
      if (!card) return [`${entry.id}: missing from the catalog`];
      return card.rarity === entry.rarity && card.colors.join() === entry.colors.join()
        ? []
        : [
            `${entry.id}: catalog ${card.rarity} ${card.colors} / list ${entry.rarity} ${entry.colors}`,
          ];
    });
}
