import { Component, computed, inject, signal } from '@angular/core';
import type { CardNumber } from '../../domain/card-number';
import type { Language } from '../../domain/language';
import { GROWING_SETS, percentOwned, type SetProgress } from '../../domain/progress';
import { Sheet } from '../components/sheet';
import { languageLabel } from '../labels';
import { ScannerStore } from '../scanner.store';

/** What a sheet is currently showing. */
type SheetContent =
  | { readonly kind: 'journal' }
  | { readonly kind: 'reset' }
  | { readonly kind: 'missing'; readonly set: SetProgress }
  | {
      readonly kind: 'remove';
      readonly cardNumber: CardNumber;
      readonly language: Language | undefined;
    };

const UNKNOWN_SET = 'Hors catalogue';

/** What was counted: the cards by set, the progress of each set, the journal and the reset. */
@Component({
  selector: 'app-recap-screen',
  imports: [Sheet],
  templateUrl: './recap.screen.html',
  styleUrl: './recap.screen.scss',
})
export class RecapScreen {
  protected readonly store = inject(ScannerStore);
  protected readonly languageLabel = languageLabel;
  protected readonly percentOwned = percentOwned;
  protected readonly isGrowing = (setId: string): boolean => GROWING_SETS.includes(setId);
  protected readonly view = signal<'cards' | 'sets'>('cards');
  protected readonly sheet = signal<SheetContent | undefined>(undefined);

  /** The counted lines grouped by set of origin, unknown cards last. */
  protected readonly groups = computed(() => {
    const groups = new Map<string, ReturnType<typeof this.store.lines>>();
    for (const line of this.store.lines()) {
      const set = line.details?.setId || UNKNOWN_SET;
      groups.set(set, [...(groups.get(set) ?? []), line]);
    }
    return [...groups]
      .sort(([a], [b]) =>
        a === UNKNOWN_SET
          ? 1
          : b === UNKNOWN_SET
            ? -1
            : a.localeCompare(b, 'en', { numeric: true }),
      )
      .map(([set, lines]) => ({ set, lines }));
  });

  protected readonly sheetTitle = computed(() => {
    const sheet = this.sheet();
    switch (sheet?.kind) {
      case 'journal':
        return 'Journal des dernières cartes comptées';
      case 'reset':
        return 'Effacer toutes les cartes comptées ?';
      case 'missing':
        return `${sheet.set.setId} · manquantes`;
      case 'remove':
        return `Retirer ${sheet.cardNumber} ${languageLabel(sheet.language)} ?`;
      default:
        return '';
    }
  });

  protected removeOne(cardNumber: CardNumber, language: Language | undefined, quantity: number) {
    // The last copy cannot be added back by hand: ask before removing the line.
    if (quantity > 1) this.store.correct(cardNumber, language, -1);
    else this.sheet.set({ kind: 'remove', cardNumber, language });
  }

  protected confirmRemoval(): void {
    const sheet = this.sheet();
    if (sheet?.kind === 'remove') this.store.correct(sheet.cardNumber, sheet.language, -1);
    this.sheet.set(undefined);
  }

  protected confirmReset(): void {
    this.store.resetTally();
    this.sheet.set(undefined);
  }

  protected dotColor(color: string): string {
    return `var(--c-${color})`;
  }
}
