import { parseCardNumber } from '../domain/card-number';
import { exportTally } from './export-session';
import type { ExportPort } from './ports/export.port';

describe('exportTally', () => {
  const tally = {
    lines: [{ cardNumber: parseCardNumber('OP99-001')!, language: 'en' as const, quantity: 2 }],
    unreadable: 0,
  };
  const calls: [string, string, string][] = [];
  const port: ExportPort = {
    exportFile: async (name, content, type) => void calls.push([name, content, type]),
  };

  beforeEach(() => (calls.length = 0));

  it('writes a CSV named after the date', async () => {
    await exportTally('csv', tally, new Map(), port, new Date(2026, 11, 4, 9, 5, 7));

    expect(calls).toHaveLength(1);
    expect(calls[0]![0]).toBe('tcg-scanner-20261204-090507.csv');
    expect(calls[0]![2]).toBe('text/csv');
    expect(calls[0]![1]).toContain('other_set;;OP99-001;en;;;2');
  });

  it('writes a JSON file', async () => {
    await exportTally('json', tally, new Map(), port, new Date(2026, 11, 4, 9, 5, 7));

    expect(calls[0]![0]).toBe('tcg-scanner-20261204-090507.json');
    expect(calls[0]![2]).toBe('application/json');
    expect(JSON.parse(calls[0]![1]).rows).toHaveLength(1);
    expect(JSON.parse(calls[0]![1]).progress).toEqual([]);
  });
});
