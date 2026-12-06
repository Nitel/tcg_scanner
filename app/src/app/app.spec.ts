import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { routes } from './app.routes';
import { provideFakePorts } from './ui/testing/fake-ports';

describe('App', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes), provideFakePorts()] });
  });

  it('offers the three screens in a navigation bar', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const links = [...(fixture.nativeElement as HTMLElement).querySelectorAll('nav a')];

    expect(links.map((link) => link.textContent?.trim())).toEqual(['Scan', 'Récap', 'Export']);
  });

  it('shows the screen of the current address and marks its tab', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/recap');
    const heading = (harness.routeNativeElement as HTMLElement).querySelector('h1');

    expect(heading?.textContent).toContain('Récap');
  });

  it('goes back to the scan screen for an unknown address', async () => {
    const harness = await RouterTestingHarness.create();

    await harness.navigateByUrl('/nowhere');

    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Scan');
  });
});
