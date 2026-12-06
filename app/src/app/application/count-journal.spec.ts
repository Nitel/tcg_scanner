import { parseCardNumber } from '../domain/card-number';
import { JOURNAL_SIZE, type JournalEntry } from '../domain/journal';
import { CountJournal } from './count-journal';
import type { JournalPort } from './ports/journal.port';

describe('CountJournal', () => {
  let saved: readonly JournalEntry[];
  let state: readonly JournalEntry[];
  let journal: CountJournal;
  const A = parseCardNumber('OP18-001')!;

  beforeEach(() => {
    saved = [];
    const port: JournalPort = { load: () => saved, save: (entries) => (saved = entries) };
    journal = new CountJournal(
      port,
      (entries) => (state = entries),
      () => 1000,
    );
  });

  it('records a counted card with what the reading saw', () => {
    journal.recordCard({ cardNumber: A, language: 'fr', reads: 2, evidence: { en: 0, fr: 7 } }, 3);

    expect(state).toEqual([
      {
        at: 1000,
        kind: 'counted',
        cardNumber: A,
        language: 'fr',
        reads: 2,
        attempts: 3,
        evidence: { en: 0, fr: 7 },
      },
    ]);
    expect(saved).toEqual(state);
  });

  it('records an unreadable card and a manual correction', () => {
    journal.recordCard(undefined, 5);
    journal.recordCorrection(A, 'en', -1);

    expect(state.map((e) => e.kind)).toEqual(['unreadable', 'corrected']);
    expect(state[1]).toMatchObject({ cardNumber: A, language: 'en', change: -1 });
  });

  it('keeps only the latest entries', () => {
    for (let i = 0; i < JOURNAL_SIZE + 5; i++) journal.recordCard(undefined, i);

    expect(state).toHaveLength(JOURNAL_SIZE);
    expect(state.at(-1)?.attempts).toBe(JOURNAL_SIZE + 4);
  });
});
