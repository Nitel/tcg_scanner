import { parseCardNumber } from './card-number';
import { CardPassage } from './card-passage';
import { NO_EVIDENCE } from './language';

const A = parseCardNumber('OP18-001')!;
const B = parseCardNumber('OP18-002')!;
const C = parseCardNumber('OP18-003')!;
const EN = { en: 9, fr: 0 };
const FR = { en: 0, fr: 9 };

describe('CardPassage', () => {
  let passage: CardPassage;

  beforeEach(() => {
    passage = new CardPassage();
    passage.start();
  });

  it('counts a number once it was read twice in a row, with its language', () => {
    expect(passage.read(A, EN)).toBeUndefined();
    expect(passage.read(A, EN)).toMatchObject({ cardNumber: A, language: 'en', reads: 2 });
    expect(passage.read(A, EN)).toBeUndefined();
    expect(passage.end()).toBeUndefined();
  });

  it('does not count a number read only once, even if the card then leaves', () => {
    passage.read(A, EN);

    expect(passage.end()).toBe('unreadable');
  });

  it('does not trust an isolated misread among good reads', () => {
    // 0 read as 4: the wrong number never gets two reads in a row.
    expect([A, B, A, C, A].map((n) => passage.read(n, EN))).toEqual(Array(5).fill(undefined));
    expect(passage.end()).toBe('unreadable');
  });

  it('waits for the language, then counts with it', () => {
    passage.read(A, NO_EVIDENCE);
    expect(passage.read(A, NO_EVIDENCE)).toBeUndefined();
    expect(passage.isCounted).toBe(false);

    expect(passage.read(A, { en: 0, fr: 9 })).toMatchObject({
      cardNumber: A,
      language: 'fr',
      reads: 3,
    });
  });

  it('counts without language after a few reads', () => {
    passage.read(A, NO_EVIDENCE);
    expect(passage.read(A, NO_EVIDENCE)).toBeUndefined();

    expect(passage.read(A, NO_EVIDENCE)).toMatchObject({
      cardNumber: A,
      language: undefined,
      reads: 3,
    });
  });

  it('counts a card removed after two reads without a clear language', () => {
    passage.read(A, NO_EVIDENCE);
    passage.read(A, NO_EVIDENCE);

    expect(passage.end()).toMatchObject({ cardNumber: A, language: undefined, reads: 2 });
    expect(passage.end()).toBeUndefined();
  });

  it('starts over when another number is read before counting', () => {
    passage.read(A, NO_EVIDENCE);
    passage.read(B, NO_EVIDENCE);
    passage.read(B, NO_EVIDENCE);

    expect(passage.end()).toMatchObject({ cardNumber: B, reads: 2 });
  });

  it('counts an unread card as unreadable, once', () => {
    expect(passage.end()).toBe('unreadable');
    expect(passage.end()).toBeUndefined();
  });

  it('needs two identical reads to change number', () => {
    passage.read(A, EN);
    passage.read(A, EN);

    expect(passage.read(B, FR)).toBeUndefined();
    expect(passage.read(B, FR)).toMatchObject({ cardNumber: B, language: 'fr' });
  });

  it('ignores an isolated different read after counting', () => {
    passage.read(A, EN);
    passage.read(A, EN);

    expect([B, A, B, C].map((n) => passage.read(n, EN))).toEqual(Array(4).fill(undefined));
  });

  it('counts the same number again on the next passage', () => {
    passage.read(A, EN);
    passage.read(A, EN);
    passage.end();
    passage.start();
    passage.read(A, EN);

    expect(passage.read(A, EN)).toBeDefined();
  });

  it('ignores reads outside a passage', () => {
    passage.end();

    expect(passage.read(A, EN)).toBeUndefined();
  });
});
