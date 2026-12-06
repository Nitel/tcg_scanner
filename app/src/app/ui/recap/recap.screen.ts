import { Component, inject } from '@angular/core';
import { GROWING_SETS, percentOwned } from '../../domain/progress';
import { languageLabel } from '../labels';
import { ScannerStore } from '../scanner.store';

/** What was counted: cards, sets, journal and reset. */
@Component({
  selector: 'app-recap-screen',
  templateUrl: './recap.screen.html',
  styleUrl: './recap.screen.scss',
})
export class RecapScreen {
  protected readonly store = inject(ScannerStore);
  protected readonly languageLabel = languageLabel;
  protected readonly percentOwned = percentOwned;
  protected readonly isGrowing = (setId: string): boolean => GROWING_SETS.includes(setId);

  protected reset(): void {
    if (window.confirm('Effacer toutes les cartes comptées ?')) this.store.resetTally();
  }
}
