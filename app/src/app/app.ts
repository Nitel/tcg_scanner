import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  template: '<h1>TCG Scanner</h1><router-outlet />',
  styles: `
    :host {
      display: block;
    }

    h1 {
      padding: var(--space-4) var(--space-4) 0;
      font-size: 1.75rem;
    }
  `,
})
export class App {}
