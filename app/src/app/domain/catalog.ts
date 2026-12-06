import { parseCardNumber, type CardNumber } from './card-number';
import type { CardColor, CatalogCard, Rarity } from './catalog-card';

export type Catalog = ReadonlyMap<CardNumber, CatalogCard>;

const COLORS: readonly string[] = ['red', 'green', 'blue', 'purple', 'black', 'yellow'];
const RARITIES: readonly string[] = ['SEC', 'SR', 'R', 'L', 'UC', 'C', 'P'];

/** Reads the generated catalog file. `undefined` when the data is not a valid catalog. */
export function parseCatalog(data: unknown): Catalog | undefined {
  const { cards } = (data ?? {}) as { cards?: unknown };
  if (!Array.isArray(cards) || cards.length === 0) return undefined;
  const catalog = new Map<CardNumber, CatalogCard>();
  for (const card of cards as Record<string, unknown>[]) {
    const cardNumber =
      typeof card?.['cardNumber'] === 'string' ? parseCardNumber(card['cardNumber']) : undefined;
    if (
      !cardNumber ||
      typeof card['setId'] !== 'string' ||
      !Array.isArray(card['products']) ||
      !card['products'].every((product) => typeof product === 'string') ||
      !Array.isArray(card['colors']) ||
      !card['colors'].every((color) => COLORS.includes(color as string)) ||
      !RARITIES.includes(card['rarity'] as string)
    ) {
      return undefined;
    }
    catalog.set(cardNumber, {
      cardNumber,
      setId: card['setId'],
      products: card['products'] as string[],
      colors: card['colors'] as CardColor[],
      rarity: card['rarity'] as Rarity,
    });
  }
  return catalog;
}
