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
  readonly setId: string;
  readonly rarity: string;
  readonly color: string;
  readonly colors: readonly CardColor[];
  /** Not in the catalog: unknown to the official lists. */
  readonly outOfSet: boolean;
}

export function cardDetails(catalog: Catalog, cardNumber: CardNumber): CardDetails {
  const card = catalog.get(cardNumber);
  if (!card) return { setId: '', rarity: '', color: '', colors: [], outOfSet: true };
  return {
    setId: card.setId,
    rarity: card.rarity,
    color: card.colors.map((color) => COLOR_NAMES[color]).join('/'),
    colors: card.colors,
    outOfSet: false,
  };
}
