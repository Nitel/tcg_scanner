import type { CardNumber } from '../domain/card-number';
import type { Catalog } from '../domain/catalog';
import type { CardColor } from '../domain/catalog-card';

const COLOR_NAMES: Record<CardColor, string> = {
  red: 'Rouge',
  green: 'Vert',
  blue: 'Bleu',
  purple: 'Violet',
  black: 'Noir',
  yellow: 'Jaune',
};

export interface CardDetails {
  readonly rarity: string;
  readonly color: string;
  /** Not in the catalog of the scanned set. */
  readonly outOfSet: boolean;
}

export function cardDetails(catalog: Catalog, cardNumber: CardNumber): CardDetails {
  const card = catalog.get(cardNumber);
  if (!card) return { rarity: '', color: '', outOfSet: true };
  return {
    rarity: card.rarity,
    color: card.colors.map((color) => COLOR_NAMES[color]).join('/'),
    outOfSet: false,
  };
}
