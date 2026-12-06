import { Component, ElementRef, OnDestroy, inject, viewChild } from '@angular/core';
import { languageLabel } from '../labels';
import { ScannerStore } from '../scanner.store';

/** Camera, aiming zone and the number being read. */
@Component({
  selector: 'app-scan-screen',
  templateUrl: './scan.screen.html',
  styleUrl: './scan.screen.scss',
})
export class ScanScreen implements OnDestroy {
  protected readonly store = inject(ScannerStore);
  protected readonly languageLabel = languageLabel;
  private readonly previewHost = viewChild.required<ElementRef<HTMLElement>>('previewHost');

  protected start(): void {
    this.store.startCamera(this.previewHost().nativeElement);
  }

  protected toggleCapture(event: Event): void {
    this.store.setCaptureEnabled((event.target as HTMLInputElement).checked);
  }

  /** The camera is only on while this screen is shown. */
  ngOnDestroy(): void {
    this.store.stopCamera();
  }
}
