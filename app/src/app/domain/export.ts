import type { CardNumber } from './card-number';
import type { Catalog } from './catalog';
import type { CardColor, Rarity } from './catalog-card';
import type { Language } from './language';
import type { SetProgress } from './progress';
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

/** Product the cards are sorted for: its cards are `op18`, any other card `other_set` (ADR 005). */
export const TARGET_PRODUCT = 'OP18';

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
    // Cards the catalog does not know come last.
    Number(a.setId === undefined) - Number(b.setId === undefined) ||
    (a.setId ?? '').localeCompare(b.setId ?? '') ||
    compareKeys(colorKey(a.colors), colorKey(b.colors)) ||
    RARITY_ORDER.indexOf(a.rarity ?? 'P') - RARITY_ORDER.indexOf(b.rarity ?? 'P') ||
    (a.cardNumber ?? '').localeCompare(b.cardNumber ?? '') ||
    LANGUAGE_ORDER.indexOf(a.language) - LANGUAGE_ORDER.indexOf(b.language)
  );
}

/**
 * Turns the tally into sorted export rows. A card of the target product is `op18`; any other
 * valid number is `other_set`, with its set, colors and rarity when the catalog knows it (ADR 007,
 * ADR 019). `alternative` stays empty until the star can be detected (ADR 015).
 */
export function buildExportRows(tally: Tally, catalog: Catalog): ExportRow[] {
  const rows: ExportRow[] = tally.lines.map(({ cardNumber, language, quantity }) => {
    const card = catalog.get(cardNumber);
    return {
      category: card?.products.includes(TARGET_PRODUCT) ? 'op18' : 'other_set',
      setId: card?.setId,
      cardNumber,
      language,
      colors: card?.colors ?? [],
      rarity: card?.rarity,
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

/** The lines of the CSV file, header first, `;` separated. */
export function csvLines(rows: readonly ExportRow[]): string[] {
  return [COLUMNS, ...rows.map(fields)].map((line) => line.map(escapeCsv).join(';'));
}

/** `;` separated, UTF-8 with a byte order mark and CRLF line ends, as French spreadsheets expect. */
export function toCsv(rows: readonly ExportRow[]): string {
  return `${BYTE_ORDER_MARK}${csvLines(rows).join('\r\n')}\r\n`;
}

/** Same rows as objects, then the progress of each set. Unknown values are `null`. */
export function toJson(rows: readonly ExportRow[], progress: readonly SetProgress[] = []): string {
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
      progress: progress.map(({ setId, owned, total }) => ({ set_id: setId, owned, total })),
    },
    null,
    2,
  );
}
