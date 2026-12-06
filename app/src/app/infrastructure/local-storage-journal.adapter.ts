import type { JournalPort } from '../application/ports/journal.port';
import type { JournalEntry } from '../domain/journal';

const KEY = 'count-journal';
const KINDS: readonly unknown[] = ['counted', 'unreadable', 'corrected'];

const isEntry = (value: unknown): value is JournalEntry => {
  const entry = value as Partial<JournalEntry> | null;
  return typeof entry?.at === 'number' && KINDS.includes(entry.kind);
};

/** `JournalPort` on top of `localStorage`: small, local, and allowed to be lost. */
export class LocalStorageJournalAdapter implements JournalPort {
  load(): readonly JournalEntry[] {
    try {
      const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
      return Array.isArray(data) ? data.filter(isEntry) : [];
    } catch {
      return [];
    }
  }

  save(entries: readonly JournalEntry[]): void {
    try {
      localStorage.setItem(KEY, JSON.stringify(entries));
    } catch {
      // Storage full or unavailable: the journal is optional.
    }
  }
}
