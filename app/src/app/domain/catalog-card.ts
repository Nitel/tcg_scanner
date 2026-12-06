import type { CardNumber } from './card-number';

export type CardColor = 'red' | 'green' | 'blue' | 'purple' | 'black' | 'yellow';

/** Base rarities only (ADR 005). */
export type Rarity = 'SEC' | 'SR' | 'R' | 'L' | 'UC' | 'C' | 'P';

export interface CatalogCard {
  readonly cardNumber: CardNumber;
  /** Set the card comes from, given by its number: `OP17-119` is `OP17` (ADR 019). */
  readonly setId: string;
  /** Every product whose list contains the card, reprints included. */
  readonly products: readonly string[];
  readonly colors: readonly CardColor[];
  readonly rarity: Rarity;
}
