import { parseCardNumber } from './card-number';
import type { Catalog } from './catalog';
import { buildProgress, percentOwned } from './progress';
import type { Tally } from './tally';

// Fictive sets only.
const number = (value: string) => parseCardNumber(value)!;
const CATALOG: Catalog = new Map(
  ['OP99-001', 'OP99-002', 'OP99-003', 'OP99-004', 'EB99-001', 'EB99-002', 'ST99-001'].map((n) => [
    number(n),
    { cardNumber: number(n), setId: n.split('-')[0]!, products: [], colors: ['red'], rarity: 'C' },
  ]),
);
const line = (value: string, language: 'en' | 'fr' | undefined = 'en', quantity = 1) => ({
  cardNumber: number(value),
  language,
  quantity,
});

describe('buildProgress', () => {
  it('counts distinct numbers per set, whatever the language or the quantity', () => {
    const tally: Tally = {
      lines: [
        line('OP99-001', 'en', 3),
        line('OP99-001', 'fr'),
        line('OP99-003'),
        line('EB99-002'),
      ],
      unreadable: 2,
    };

    const progress = buildProgress(tally, CATALOG);

    expect(progress.map((set) => [set.setId, set.owned, set.total])).toEqual([
      ['EB99', 1, 2],
      ['OP99', 2, 4],
    ]);
    expect(progress[1]?.missing).toEqual(['OP99-002', 'OP99-004']);
    expect(percentOwned(progress[1]!)).toBe(50);
  });

  it('ignores numbers the catalog does not know, and sets without any card', () => {
    const tally: Tally = { lines: [line('OP98-010')], unreadable: 0 };

    expect(buildProgress(tally, CATALOG)).toEqual([]);
  });

  it('shows a complete set with nothing missing', () => {
    const tally: Tally = { lines: [line('ST99-001', undefined)], unreadable: 0 };

    const [set] = buildProgress(tally, CATALOG);

    expect(set).toMatchObject({ setId: 'ST99', owned: 1, total: 1, missing: [] });
    expect(percentOwned(set!)).toBe(100);
  });
});
