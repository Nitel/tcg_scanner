import { parseCardNumber } from './card-number';
import {
  addToTally,
  changeQuantity,
  changeUnreadable,
  EMPTY_TALLY,
  parseTally,
  totalCards,
} from './tally';

const A = parseCardNumber('OP18-001')!;
const B = parseCardNumber('OP18-002')!;
const en = (cardNumber: typeof A) => ({ cardNumber, language: 'en' as const });
const fr = (cardNumber: typeof A) => ({ cardNumber, language: 'fr' as const });
const unknown = (cardNumber: typeof A) => ({ cardNumber, language: undefined });

describe('tally', () => {
  it('groups by number and language, sorted, and counts unreadable cards apart', () => {
    const tally = [en(B), fr(A), en(A), undefined, en(B), unknown(A), fr(A)].reduce(
      addToTally,
      EMPTY_TALLY,
    );

    expect(tally).toEqual({
      lines: [
        { cardNumber: A, language: 'en', quantity: 1 },
        { cardNumber: A, language: 'fr', quantity: 2 },
        { cardNumber: A, language: undefined, quantity: 1 },
        { cardNumber: B, language: 'en', quantity: 2 },
      ],
      unreadable: 1,
    });
    expect(totalCards(tally)).toBe(7);
  });
});

describe('parseTally', () => {
  it('reads back a stored tally', () => {
    const tally = [en(A), unknown(B), undefined].reduce(addToTally, EMPTY_TALLY);

    expect(parseTally(JSON.parse(JSON.stringify(tally)))).toEqual(tally);
  });

  it('reads a tally saved before the language existed', () => {
    const old = { lines: [{ cardNumber: 'OP18-001', quantity: 2 }], unreadable: 1 };

    expect(parseTally(old)).toEqual({
      lines: [{ cardNumber: A, language: undefined, quantity: 2 }],
      unreadable: 1,
    });
  });

  it.each([
    null,
    {},
    { lines: [], unreadable: -1 },
    { lines: [{ cardNumber: 'nope', quantity: 1 }], unreadable: 0 },
    { lines: [{ cardNumber: 'OP18-001', quantity: 0 }], unreadable: 0 },
    { lines: [{ cardNumber: 'OP18-001', quantity: 1, language: 'de' }], unreadable: 0 },
  ])('rejects %j', (data) => {
    expect(parseTally(data)).toBeUndefined();
  });
});

describe('manual corrections', () => {
  const tally = [en(A), en(A), fr(A), undefined].reduce(addToTally, EMPTY_TALLY);

  it('removes and adds copies of one line, without touching the others', () => {
    const fewer = changeQuantity(tally, A, 'en', -1);
    const more = changeQuantity(tally, A, 'fr', 1);

    expect(fewer.lines.map((l) => [l.language, l.quantity])).toEqual([
      ['en', 1],
      ['fr', 1],
    ]);
    expect(more.lines.map((l) => [l.language, l.quantity])).toEqual([
      ['en', 2],
      ['fr', 2],
    ]);
  });

  it('drops a line that reaches zero', () => {
    const fewer = changeQuantity(tally, A, 'fr', -1);

    expect(fewer.lines.map((l) => l.language)).toEqual(['en']);
  });

  it('ignores a line that does not exist', () => {
    expect(changeQuantity(tally, B, 'en', -1)).toEqual(tally);
  });

  it('adjusts the unreadable cards, never below zero', () => {
    expect(changeUnreadable(tally, 1).unreadable).toBe(2);
    expect(changeUnreadable(tally, -5).unreadable).toBe(0);
  });
});
