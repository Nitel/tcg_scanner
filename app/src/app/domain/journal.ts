import type { LanguageEvidence } from './language';

/** One thing that changed the tally, kept to understand a doubtful count afterwards. */
export interface JournalEntry {
  /** Milliseconds since 1970. */
  readonly at: number;
  readonly kind: 'counted' | 'unreadable' | 'corrected';
  readonly cardNumber?: string;
  readonly language?: 'en' | 'fr';
  /** Identical reads behind a counted card, and attempts made during the passage. */
  readonly reads?: number;
  readonly attempts?: number;
  readonly evidence?: LanguageEvidence;
  /** Manual correction: `+1` or `-1`. */
  readonly change?: number;
}

export const JOURNAL_SIZE = 100;

/** Keeps the latest entries, oldest first. */
export function appendToJournal(
  entries: readonly JournalEntry[],
  entry: JournalEntry,
): readonly JournalEntry[] {
  return [...entries, entry].slice(-JOURNAL_SIZE);
}
