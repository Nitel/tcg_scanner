import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Component } from '@angular/core';
import { TabBar } from './tab-bar';

@Component({ template: '' })
class Blank {}

describe('TabBar', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: Blank },
          { path: 'recap', component: Blank },
          { path: 'export', component: Blank },
        ]),
      ],
    });
  });

  it('marks the tab of the current screen, and only that one', async () => {
    const fixture = TestBed.createComponent(TabBar);
    const router = TestBed.inject(Router);
    await RouterTestingHarness.create('/recap');
    fixture.detectChanges();
    await fixture.whenStable();
    const current = [...(fixture.nativeElement as HTMLElement).querySelectorAll('a')].filter(
      (link) => link.getAttribute('aria-current') === 'page',
    );

    expect(router.url).toBe('/recap');
    expect(current.map((link) => link.textContent?.trim())).toEqual(['Récap']);
  });
});
