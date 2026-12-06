import { Component, ElementRef, effect, input, output, viewChild } from '@angular/core';

/**
 * Sheet rising from the bottom of the screen, for details and confirmations: nothing behind it
 * moves. It is a native `<dialog>`, which brings the focus trap, the Escape key and, with
 * `closedby`, the dismissal by a tap outside (browsers that do not know it keep the close button).
 */
@Component({
  selector: 'app-sheet',
  template: `
    <dialog #dialog closedby="any" [attr.aria-label]="title()" (close)="closed.emit()">
      <div class="head">
        <b>{{ title() }}</b>
        <button type="button" class="btn btn--round" aria-label="Fermer" (click)="closed.emit()">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <div class="body"><ng-content /></div>
    </dialog>
  `,
  styleUrl: './sheet.scss',
})
export class Sheet {
  readonly open = input.required<boolean>();
  readonly title = input.required<string>();
  readonly closed = output<void>();
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    effect(() => {
      const dialog = this.dialog().nativeElement;
      if (this.open() === dialog.open) return;
      if (this.open()) {
        // Without `showModal` (very old WebView), the dialog is simply shown.
        if (dialog.showModal) dialog.showModal();
        else dialog.setAttribute('open', '');
      } else if (dialog.close) dialog.close();
      else dialog.removeAttribute('open');
    });
  }
}
