import type { Catalog } from '../domain/catalog';
import { buildExportRows, toCsv, toJson } from '../domain/export';
import { buildProgress } from '../domain/progress';
import type { Tally } from '../domain/tally';
import { timestamp } from './file-name';
import type { ExportPort } from './ports/export.port';

export type ExportFormat = 'csv' | 'json';

/** Builds the export file of the counted cards and hands it to the user (ADR 007). */
export async function exportTally(
  format: ExportFormat,
  tally: Tally,
  catalog: Catalog,
  port: ExportPort,
  now: Date = new Date(),
): Promise<void> {
  const rows = buildExportRows(tally, catalog);
  const fileName = `tcg-scanner-${timestamp(now)}.${format}`;
  await (format === 'csv'
    ? port.exportFile(fileName, toCsv(rows), 'text/csv')
    : port.exportFile(fileName, toJson(rows, buildProgress(tally, catalog)), 'application/json'));
}
