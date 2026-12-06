import type { CountedCard } from '../domain/card-passage';
import type { CardNumber } from '../domain/card-number';
import type { Language } from '../domain/language';
import { appendToJournal, type JournalEntry } from '../domain/journal';
import type { JournalPort } from './ports/journal.port';

/** Records each count and each manual correction, newest last. */
export class CountJournal {
  private entries: readonly JournalEntry[];

  constructor(
    private readonly port: JournalPort,
    private readonly onState: (entries: readonly JournalEntry[]) => void,
    private readonly now: () => number = () => Date.now(),
  ) {
    this.entries = port.load();
    onState(this.entries);
  }

  /** `undefined` is a card that left unread. `attempts` counts the reads tried for it. */
  recordCard(card: CountedCard | undefined, attempts: number): void {
    this.add(
      card
        ? {
            at: this.now(),
            kind: 'counted',
            cardNumber: card.cardNumber,
            language: card.language,
            reads: card.reads,
            attempts,
            evidence: card.evidence,
          }
        : { at: this.now(), kind: 'unreadable', attempts },
    );
  }

  /** `cardNumber` is `undefined` for the unreadable cards. */
  recordCorrection(
    cardNumber: CardNumber | undefined,
    language: Language | undefined,
    change: number,
  ): void {
    this.add({ at: this.now(), kind: 'corrected', cardNumber, language, change });
  }

  private add(entry: JournalEntry): void {
    this.entries = appendToJournal(this.entries, entry);
    this.port.save(this.entries);
    this.onState(this.entries);
  }
}
