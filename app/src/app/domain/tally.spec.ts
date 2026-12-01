import { parseCardNumber } from './card-number';
import { addToTally, EMPTY_TALLY, parseTally, totalCards } from './tally';

const A = parseCardNumber('OP18-001')!;
const B = parseCardNumber('OP18-002')!;

describe('tally', () => {
  it('groups by number, sorted, and counts unreadable cards apart', () => {
    const tally = [B, A, undefined, B].reduce(addToTally, EMPTY_TALLY);

    expect(tally).toEqual({
      lines: [
        { cardNumber: A, quantity: 1 },
        { cardNumber: B, quantity: 2 },
      ],
      unreadable: 1,
    });
    expect(totalCards(tally)).toBe(4);
  });
});

describe('parseTally', () => {
  it('reads back a stored tally', () => {
    const tally = [A, undefined].reduce(addToTally, EMPTY_TALLY);

    expect(parseTally(JSON.parse(JSON.stringify(tally)))).toEqual(tally);
  });

  it.each([
    null,
    {},
    { lines: [], unreadable: -1 },
    { lines: [{ cardNumber: 'nope', quantity: 1 }], unreadable: 0 },
    { lines: [{ cardNumber: 'OP18-001', quantity: 0 }], unreadable: 0 },
  ])('rejects %j', (data) => {
    expect(parseTally(data)).toBeUndefined();
  });
});
