import { Component, inject } from '@angular/core';
import { ScannerStore } from '../scanner.store';

/** Export of the counted cards: the file is built here, then handed to the system share menu. */
@Component({
  selector: 'app-export-screen',
  templateUrl: './export.screen.html',
  styleUrl: './export.screen.scss',
})
export class ExportScreen {
  protected readonly store = inject(ScannerStore);
}
