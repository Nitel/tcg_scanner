import { parseCardNumber } from './card-number';
import { addToTally, EMPTY_TALLY, totalCards } from './tally';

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
