import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ScannerStore } from './ui/scanner.store';
import { TabBar } from './ui/shell/tab-bar';

@Component({
  imports: [RouterOutlet, TabBar],
  selector: 'app-root',
  template: `
    <main><router-outlet /></main>
    <app-tab-bar />
  `,
  styles: `
    :host {
      display: grid;
      grid-template-rows: minmax(0, 1fr) auto;
      height: 100dvh;
    }

    main {
      min-height: 0;
      overflow-y: auto;
    }

    @media (min-width: 640px) {
      :host {
        grid-template-rows: none;
        grid-template-columns: 210px minmax(0, 1fr);
      }

      app-tab-bar {
        order: -1;
      }
    }
  `,
  host: { '(document:visibilitychange)': 'onVisibilityChange()' },
})
export class App {
  private readonly store = inject(ScannerStore);

  protected onVisibilityChange(): void {
    if (document.hidden) this.store.suspendCamera();
    else this.store.resumeCamera();
  }
}
