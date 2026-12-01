import { parseCardNumber } from './card-number';
import { CardPassage } from './card-passage';

const A = parseCardNumber('OP18-001')!;
const B = parseCardNumber('OP18-002')!;
const C = parseCardNumber('OP18-003')!;

describe('CardPassage', () => {
  let passage: CardPassage;

  beforeEach(() => {
    passage = new CardPassage();
    passage.start();
  });

  it('counts the first read only once', () => {
    expect([A, A, A].map((n) => passage.read(n))).toEqual([A, undefined, undefined]);
    expect(passage.end()).toBe(false);
  });

  it('counts an unread card as unreadable, once', () => {
    expect(passage.end()).toBe(true);
    expect(passage.end()).toBe(false);
  });

  it('needs two identical reads to change number', () => {
    passage.read(A);

    expect(passage.read(B)).toBeUndefined();
    expect(passage.read(B)).toBe(B);
  });

  it('ignores an isolated different read', () => {
    passage.read(A);

    expect([B, A, B, C].map((n) => passage.read(n))).toEqual(Array(4).fill(undefined));
  });

  it('counts the same number again on the next passage', () => {
    passage.read(A);
    passage.end();
    passage.start();

    expect(passage.read(A)).toBe(A);
  });

  it('ignores reads outside a passage', () => {
    passage.end();

    expect(passage.read(A)).toBeUndefined();
  });
});
