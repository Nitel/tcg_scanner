import { parseCardNumber } from './card-number';
import { CardPassage } from './card-passage';
import { NO_EVIDENCE } from './language';

const A = parseCardNumber('OP18-001')!;
const B = parseCardNumber('OP18-002')!;
const C = parseCardNumber('OP18-003')!;
const EN = { en: 9, fr: 0 };
const FR = { en: 0, fr: 9 };
const THIN = { en: 1, fr: 0 };

describe('CardPassage', () => {
  let passage: CardPassage;

  beforeEach(() => {
    passage = new CardPassage();
    passage.start();
  });

  it('counts the first read once, when its language is clear', () => {
    expect(passage.read(A, EN)).toEqual({ cardNumber: A, language: 'en' });
    expect(passage.read(A, EN)).toBeUndefined();
    expect(passage.end()).toBeUndefined();
  });

  it('waits for the language, then counts with it', () => {
    expect(passage.read(A, THIN)).toBeUndefined();
    expect(passage.isCounted).toBe(false);

    expect(passage.read(A, { en: 0, fr: 5 })).toEqual({ cardNumber: A, language: 'fr' });
  });

  it('counts without language after a few reads', () => {
    expect(passage.read(A, NO_EVIDENCE)).toBeUndefined();
    expect(passage.read(A, NO_EVIDENCE)).toBeUndefined();

    expect(passage.read(A, NO_EVIDENCE)).toEqual({ cardNumber: A, language: undefined });
  });

  it('counts a card removed before its language was clear', () => {
    passage.read(A, THIN);

    expect(passage.end()).toEqual({ cardNumber: A, language: undefined });
    expect(passage.end()).toBeUndefined();
  });

  it('starts over when another number is read before counting', () => {
    passage.read(A, THIN);
    passage.read(B, THIN);

    expect(passage.end()).toEqual({ cardNumber: B, language: undefined });
  });

  it('counts an unread card as unreadable, once', () => {
    expect(passage.end()).toBe('unreadable');
    expect(passage.end()).toBeUndefined();
  });

  it('needs two identical reads to change number', () => {
    passage.read(A, EN);

    expect(passage.read(B, FR)).toBeUndefined();
    expect(passage.read(B, FR)).toEqual({ cardNumber: B, language: 'fr' });
  });

  it('ignores an isolated different read', () => {
    passage.read(A, EN);

    expect([B, A, B, C].map((n) => passage.read(n, EN))).toEqual(Array(4).fill(undefined));
  });

  it('counts the same number again on the next passage', () => {
    passage.read(A, EN);
    passage.end();
    passage.start();

    expect(passage.read(A, EN)).toBeDefined();
  });

  it('ignores reads outside a passage', () => {
    passage.end();

    expect(passage.read(A, EN)).toBeUndefined();
  });
});
