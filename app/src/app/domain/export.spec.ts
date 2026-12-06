import { parseCardNumber, type CardNumber } from './card-number';
import type { CatalogCard } from './catalog-card';
import { buildExportRows, csvLines, toCsv, toJson } from './export';
import type { Tally } from './tally';

// Fictive cards only.
const number = (value: string) => parseCardNumber(value)!;
const card = (
  value: string,
  colors: CatalogCard['colors'],
  rarity: CatalogCard['rarity'],
): CatalogCard => ({
  cardNumber: number(value),
  setId: 'OP99',
  products: ['OP18'],
  colors,
  rarity,
});
const CATALOG = new Map<CardNumber, CatalogCard>(
  [
    card('OP99-001', ['yellow'], 'C'),
    card('OP99-002', ['red'], 'SR'),
    card('OP99-003', ['red'], 'C'),
    card('OP99-004', ['red', 'green'], 'L'),
    card('OP99-005', ['green'], 'R'),
  ].map((entry) => [entry.cardNumber, entry]),
);

// Reprinted in the target product, with another set of origin.
CATALOG.set(number('OP97-020'), {
  cardNumber: number('OP97-020'),
  setId: 'OP97',
  products: ['OP97', 'OP18'],
  colors: ['black'],
  rarity: 'SEC',
});
// Known, but not in the target product.
CATALOG.set(number('OP98-010'), {
  cardNumber: number('OP98-010'),
  setId: 'OP98',
  products: ['OP98'],
  colors: ['blue'],
  rarity: 'UC',
});

const TALLY: Tally = {
  lines: [
    { cardNumber: number('OP99-001'), language: 'en', quantity: 2 },
    { cardNumber: number('OP99-002'), language: 'fr', quantity: 1 },
    { cardNumber: number('OP99-003'), language: undefined, quantity: 4 },
    { cardNumber: number('OP99-004'), language: 'en', quantity: 1 },
    { cardNumber: number('OP99-005'), language: 'en', quantity: 3 },
    { cardNumber: number('OP98-010'), language: 'fr', quantity: 5 },
    { cardNumber: number('OP98-010'), language: 'en', quantity: 1 },
    { cardNumber: number('OP97-020'), language: 'en', quantity: 1 },
    { cardNumber: number('XX01-001'), language: 'en', quantity: 1 },
  ],
  unreadable: 2,
};

describe('buildExportRows', () => {
  it('sorts by category, color, rarity, number and language', () => {
    const rows = buildExportRows(TALLY, CATALOG);

    expect(rows.map((r) => [r.category, r.cardNumber ?? '', r.language ?? ''].join(' '))).toEqual([
      // set of origin first, then red (SR before C), green, yellow, and the multicolor card
      'op18 OP97-020 en',
      'op18 OP99-002 fr',
      'op18 OP99-003 ',
      'op18 OP99-005 en',
      'op18 OP99-001 en',
      'op18 OP99-004 en',
      'unreadable  ',
      'other_set OP98-010 en',
      'other_set OP98-010 fr',
      // unknown to the catalog: last
      'other_set XX01-001 en',
    ]);
  });

  it('fills the data of known cards outside the target product, and nothing else', () => {
    const rows = buildExportRows(TALLY, CATALOG);
    const find = (number?: string) => rows.find((r) => r.cardNumber === number);

    expect(find('OP98-010')).toMatchObject({ category: 'other_set', setId: 'OP98', rarity: 'UC' });
    expect(find('OP97-020')).toMatchObject({ category: 'op18', setId: 'OP97' });
    expect(find('XX01-001')).toMatchObject({ setId: undefined, colors: [], rarity: undefined });
    expect(find(undefined)).toMatchObject({
      category: 'unreadable',
      setId: undefined,
      quantity: 2,
    });
  });

  it('exports the total number of cards counted', () => {
    const total = buildExportRows(TALLY, CATALOG).reduce((sum, row) => sum + row.quantity, 0);

    expect(total).toBe(2 + 1 + 4 + 1 + 3 + 5 + 1 + 1 + 1 + 2);
  });
});

describe('toCsv', () => {
  it('writes a BOM, semicolons, CRLF and a header', () => {
    const csv = toCsv(buildExportRows(TALLY, CATALOG));
    const lines = csv.slice(1).split('\r\n');

    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(lines[0]).toBe('category;set_id;card_number;language;color;rarity;quantity');
    expect(lines[1]).toBe('op18;OP97;OP97-020;en;black;SEC;1');
    expect(lines).toContain('op18;OP99;OP99-002;fr;red;SR;1');
    expect(lines).toContain('other_set;OP98;OP98-010;fr;blue;UC;5');
    expect(lines).toContain('op18;OP99;OP99-004;en;red/green;L;1');
    expect(lines).toContain('unreadable;;;;;;2');
    expect(lines.at(-1)).toBe('');
  });

  it('quotes values that contain a separator', () => {
    const csv = toCsv([
      {
        category: 'other_set',
        setId: 'A;B',
        cardNumber: undefined,
        language: undefined,
        colors: [],
        rarity: undefined,
        quantity: 1,
      },
    ]);

    expect(csv).toContain('other_set;"A;B";');
  });
});

describe('csvLines', () => {
  it('gives the header and one line per row, without the byte order mark', () => {
    const lines = csvLines(buildExportRows(TALLY, CATALOG));

    expect(lines[0]).toBe('category;set_id;card_number;language;color;rarity;quantity');
    expect(lines).toHaveLength(11);
    expect(lines.every((line) => line.charCodeAt(0) !== 0xfeff)).toBe(true);
  });
});

describe('toJson', () => {
  it('writes the same rows, with null for unknown values', () => {
    const progress = [{ setId: 'OP99', owned: 2, total: 5, missing: [] }];
    const { rows, progress: written } = JSON.parse(
      toJson(buildExportRows(TALLY, CATALOG), progress),
    );

    expect(rows).toHaveLength(10);
    expect(written).toEqual([{ set_id: 'OP99', owned: 2, total: 5 }]);
    expect(rows[1]).toEqual({
      category: 'op18',
      set_id: 'OP99',
      card_number: 'OP99-002',
      language: 'fr',
      colors: ['red'],
      rarity: 'SR',
      quantity: 1,
    });
    expect(rows.find((r: { category: string }) => r.category === 'unreadable')).toMatchObject({
      set_id: null,
      card_number: null,
      colors: [],
    });
  });
});
