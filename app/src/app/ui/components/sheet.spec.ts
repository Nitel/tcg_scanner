import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Sheet } from './sheet';

@Component({
  imports: [Sheet],
  template: `
    <app-sheet [open]="open()" title="Détails" (closed)="closes = closes + 1">
      <p>Contenu</p>
    </app-sheet>
  `,
})
class Host {
  readonly open = signal(false);
  closes = 0;
}

describe('Sheet', () => {
  const setup = async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const dialog = (fixture.nativeElement as HTMLElement).querySelector('dialog')!;
    return { fixture, dialog };
  };

  it('is closed until it is opened, and shows its title and content', async () => {
    const { fixture, dialog } = await setup();

    expect(dialog.hasAttribute('open')).toBe(false);
    fixture.componentInstance.open.set(true);
    await fixture.whenStable();

    expect(dialog.hasAttribute('open')).toBe(true);
    expect(dialog.getAttribute('aria-label')).toBe('Détails');
    expect(dialog.textContent).toContain('Contenu');
  });

  it('closes again when the owner closes it', async () => {
    const { fixture, dialog } = await setup();
    fixture.componentInstance.open.set(true);
    await fixture.whenStable();

    fixture.componentInstance.open.set(false);
    await fixture.whenStable();

    expect(dialog.hasAttribute('open')).toBe(false);
  });

  it('asks to close from its close button', async () => {
    const { fixture, dialog } = await setup();
    fixture.componentInstance.open.set(true);
    await fixture.whenStable();

    dialog.querySelector<HTMLButtonElement>('button[aria-label="Fermer"]')?.click();

    expect(fixture.componentInstance.closes).toBe(1);
  });
});
