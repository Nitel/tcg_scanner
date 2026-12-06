import {
  Component,
  ElementRef,
  OnDestroy,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Sheet } from '../components/sheet';
import { languageLabel } from '../labels';
import { ScannerStore } from '../scanner.store';
import { scanView } from './scan-view';

/** Camera, aiming zone and the number being read. No list and no scrolling (ADR 021). */
@Component({
  selector: 'app-scan-screen',
  imports: [Sheet],
  templateUrl: './scan.screen.html',
  styleUrl: './scan.screen.scss',
})
export class ScanScreen implements OnDestroy {
  protected readonly store = inject(ScannerStore);
  protected readonly languageLabel = languageLabel;
  protected readonly diagnosticOpen = signal(false);
  private readonly previewHost = viewChild.required<ElementRef<HTMLElement>>('previewHost');

  protected readonly view = computed(() =>
    scanView({
      preview: this.store.previewState(),
      cameraFailure: this.store.cameraFailure(),
      scan: this.store.scanState(),
      reading: this.store.readingState(),
      capture: this.store.captureState(),
      unreadableFlash: this.store.unreadableFlash(),
    }),
  );
  protected readonly running = computed(() => this.store.previewState().status === 'running');
  /** Width over height of the camera image: the frame takes its shape, so the aiming zone lines up. */
  protected readonly frameRatio = computed(() => {
    const stats = this.store.stats();
    return stats ? String(stats.width / stats.height) : '0.5625';
  });
  /** The last number read stays on screen, dimmed once the card left. */
  protected readonly dimmed = computed(() => !this.store.scanState().cardPresent);

  protected start(): void {
    this.store.startCamera(this.previewHost().nativeElement);
  }

  protected toggleCapture(event: Event): void {
    this.store.setCaptureEnabled((event.target as HTMLInputElement).checked);
  }

  protected percent(value: number): string {
    return `${(value * 100).toFixed(0)} %`;
  }

  /** The camera is only on while this screen is shown. */
  ngOnDestroy(): void {
    this.store.stopCamera();
  }
}
