import type { CardNumber } from './card-number';
import type { Catalog } from './catalog';
import type { CardColor, Rarity } from './catalog-card';
import type { Language } from './language';
import type { OutputCategory } from './scan-session';
import type { Tally } from './tally';

/** One line of the export: a category, a card number and a language (ADR 007, ADR 018). */
export interface ExportRow {
  readonly category: OutputCategory;
  /** Absent when the card is not in the catalog, or not read. */
  readonly setId: string | undefined;
  readonly cardNumber: CardNumber | undefined;
  readonly language: Language | undefined;
  readonly colors: readonly CardColor[];
  readonly rarity: Rarity | undefined;
  readonly quantity: number;
}

const CATEGORY_ORDER: readonly OutputCategory[] = [
  'op18',
  'alternative',
  'unreadable',
  'other_set',
];
/** TODO(à vérifier): color order chosen with the user, ADR 007. */
const COLOR_ORDER: readonly CardColor[] = ['red', 'green', 'blue', 'purple', 'black', 'yellow'];
const RARITY_ORDER: readonly Rarity[] = ['SEC', 'SR', 'R', 'L', 'UC', 'C', 'P'];
const LANGUAGE_ORDER: readonly (Language | undefined)[] = ['en', 'fr', undefined];

/** Single colors first, in order, then the multicolor cards. */
function colorKey(colors: readonly CardColor[]): number[] {
  return [colors.length > 1 ? 1 : 0, ...colors.map((color) => COLOR_ORDER.indexOf(color))];
}

function compareKeys(a: readonly number[], b: readonly number[]): number {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const difference = (a[i] ?? -1) - (b[i] ?? -1);
    if (difference !== 0) return difference;
  }
  return 0;
}

function compareRows(a: ExportRow, b: ExportRow): number {
  return (
    CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category) ||
    (a.setId ?? '').localeCompare(b.setId ?? '') ||
    compareKeys(colorKey(a.colors), colorKey(b.colors)) ||
    RARITY_ORDER.indexOf(a.rarity ?? 'P') - RARITY_ORDER.indexOf(b.rarity ?? 'P') ||
    (a.cardNumber ?? '').localeCompare(b.cardNumber ?? '') ||
    LANGUAGE_ORDER.indexOf(a.language) - LANGUAGE_ORDER.indexOf(b.language)
  );
}

/**
 * Turns the tally into sorted export rows. The catalog decides the category: a number it knows is
 * `op18`, any other valid number is `other_set` (ADR 007). `alternative` stays empty until the
 * star can be detected (ADR 015).
 */
export function buildExportRows(tally: Tally, catalog: Catalog): ExportRow[] {
  const rows: ExportRow[] = tally.lines.map(({ cardNumber, language, quantity }) => {
    const card = catalog.get(cardNumber);
    return card
      ? {
          category: 'op18',
          setId: card.setId,
          cardNumber,
          language,
          colors: card.colors,
          rarity: card.rarity,
          quantity,
        }
      : {
          category: 'other_set',
          setId: undefined,
          cardNumber,
          language,
          colors: [],
          rarity: undefined,
          quantity,
        };
  });
  if (tally.unreadable > 0) {
    rows.push({
      category: 'unreadable',
      setId: undefined,
      cardNumber: undefined,
      language: undefined,
      colors: [],
      rarity: undefined,
      quantity: tally.unreadable,
    });
  }
  return rows.sort(compareRows);
}

const COLUMNS = ['category', 'set_id', 'card_number', 'language', 'color', 'rarity', 'quantity'];

function fields(row: ExportRow): string[] {
  return [
    row.category,
    row.setId ?? '',
    row.cardNumber ?? '',
    row.language ?? '',
    row.colors.join('/'),
    row.rarity ?? '',
    String(row.quantity),
  ];
}

/** Written with its code, as an invisible character would not survive an editor. */
const BYTE_ORDER_MARK = String.fromCharCode(0xfeff);

const escapeCsv = (value: string): string =>
  /[;"\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;

/** `;` separated, UTF-8 with a byte order mark and CRLF line ends, as French spreadsheets expect. */
export function toCsv(rows: readonly ExportRow[]): string {
  const lines = [COLUMNS, ...rows.map(fields)].map((line) => line.map(escapeCsv).join(';'));
  return `${BYTE_ORDER_MARK}${lines.join('\r\n')}\r\n`;
}

/** Same rows as objects. Unknown values are `null`; colors are a list. */
export function toJson(rows: readonly ExportRow[]): string {
  return JSON.stringify(
    {
      rows: rows.map((row) => ({
        category: row.category,
        set_id: row.setId ?? null,
        card_number: row.cardNumber ?? null,
        language: row.language ?? null,
        colors: row.colors,
        rarity: row.rarity ?? null,
        quantity: row.quantity,
      })),
    },
    null,
    2,
  );
}
