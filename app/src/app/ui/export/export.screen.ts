import { Component, inject } from '@angular/core';
import { ScannerStore } from '../scanner.store';

/** Export of the counted cards. */
@Component({
  selector: 'app-export-screen',
  templateUrl: './export.screen.html',
  styleUrl: './export.screen.scss',
})
export class ExportScreen {
  protected readonly store = inject(ScannerStore);
}
