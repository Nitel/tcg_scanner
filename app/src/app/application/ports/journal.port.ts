import type { JournalEntry } from '../../domain/journal';

/** Local diagnostic journal of what changed the tally (ADR 020). Nothing leaves the device. */
export interface JournalPort {
  /** The saved entries, or none when nothing valid is saved. */
  load(): readonly JournalEntry[];
  /** Best effort: the journal is a diagnostic aid, never a reason to fail. */
  save(entries: readonly JournalEntry[]): void;
}
