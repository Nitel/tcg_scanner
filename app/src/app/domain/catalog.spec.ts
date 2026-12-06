import { parseCardNumber } from './card-number';
import { parseCatalog } from './catalog';

const CARD = {
  cardNumber: 'OP99-001',
  setId: 'OP99',
  products: ['OP99', 'PRB99'],
  colors: ['red', 'green'],
  rarity: 'L',
};

describe('parseCatalog', () => {
  it('indexes the cards by number', () => {
    const catalog = parseCatalog({ setId: 'OP99', cards: [CARD] });

    expect(catalog?.get(parseCardNumber('OP99-001')!)).toEqual(CARD);
  });

  it.each([
    null,
    {},
    { cards: [] },
    { cards: [{ ...CARD, cardNumber: 'nope' }] },
    { cards: [{ ...CARD, colors: ['pink'] }] },
    { cards: [{ ...CARD, rarity: 'SP CARD' }] },
    { cards: [{ ...CARD, setId: 3 }] },
    { cards: [{ ...CARD, products: 'OP99' }] },
    { cards: [{ ...CARD, products: undefined }] },
  ])('rejects %j', (data) => {
    expect(parseCatalog(data)).toBeUndefined();
  });
});
