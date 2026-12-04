import { parseCardNumber } from './card-number';
import type { Catalog } from './catalog';
import type { CatalogCard } from './catalog-card';
import { buildExportRows, toCsv, toJson } from './export';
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
  colors,
  rarity,
});
const CATALOG: Catalog = new Map(
  [
    card('OP99-001', ['yellow'], 'C'),
    card('OP99-002', ['red'], 'SR'),
    card('OP99-003', ['red'], 'C'),
    card('OP99-004', ['red', 'green'], 'L'),
    card('OP99-005', ['green'], 'R'),
  ].map((entry) => [entry.cardNumber, entry]),
);

const TALLY: Tally = {
  lines: [
    { cardNumber: number('OP99-001'), language: 'en', quantity: 2 },
    { cardNumber: number('OP99-002'), language: 'fr', quantity: 1 },
    { cardNumber: number('OP99-003'), language: undefined, quantity: 4 },
    { cardNumber: number('OP99-004'), language: 'en', quantity: 1 },
    { cardNumber: number('OP99-005'), language: 'en', quantity: 3 },
    { cardNumber: number('OP98-010'), language: 'fr', quantity: 5 },
    { cardNumber: number('OP98-010'), language: 'en', quantity: 1 },
  ],
  unreadable: 2,
};

describe('buildExportRows', () => {
  it('sorts by category, color, rarity, number and language', () => {
    const rows = buildExportRows(TALLY, CATALOG);

    expect(rows.map((r) => [r.category, r.cardNumber ?? '', r.language ?? ''].join(' '))).toEqual([
      // red (SR before C), then green, then yellow, then the multicolor card
      'op18 OP99-002 fr',
      'op18 OP99-003 ',
      'op18 OP99-005 en',
      'op18 OP99-001 en',
      'op18 OP99-004 en',
      'unreadable  ',
      'other_set OP98-010 en',
      'other_set OP98-010 fr',
    ]);
  });

  it('keeps unknown values empty', () => {
    const [unreadable, otherSet] = buildExportRows(TALLY, CATALOG).filter(
      (r) => r.category === 'unreadable' || r.cardNumber === 'OP98-010',
    );

    expect(unreadable).toMatchObject({ setId: undefined, cardNumber: undefined, quantity: 2 });
    expect(otherSet).toMatchObject({ setId: undefined, colors: [], rarity: undefined });
  });

  it('exports the total number of cards counted', () => {
    const total = buildExportRows(TALLY, CATALOG).reduce((sum, row) => sum + row.quantity, 0);

    expect(total).toBe(2 + 1 + 4 + 1 + 3 + 5 + 1 + 2);
  });
});

describe('toCsv', () => {
  it('writes a BOM, semicolons, CRLF and a header', () => {
    const csv = toCsv(buildExportRows(TALLY, CATALOG));
    const lines = csv.slice(1).split('\r\n');

    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(lines[0]).toBe('category;set_id;card_number;language;color;rarity;quantity');
    expect(lines[1]).toBe('op18;OP99;OP99-002;fr;red;SR;1');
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

describe('toJson', () => {
  it('writes the same rows, with null for unknown values', () => {
    const { rows } = JSON.parse(toJson(buildExportRows(TALLY, CATALOG)));

    expect(rows).toHaveLength(8);
    expect(rows[0]).toEqual({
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
