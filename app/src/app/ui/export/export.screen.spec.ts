import { TestBed } from '@angular/core/testing';
import { parseCardNumber } from '../../domain/card-number';
import { addToTally, EMPTY_TALLY } from '../../domain/tally';
import { provideFakePorts } from '../testing/fake-ports';
import { ExportScreen } from './export.screen';

describe('ExportScreen', () => {
  const tally = addToTally(EMPTY_TALLY, {
    cardNumber: parseCardNumber('OP99-001')!,
    language: 'en',
  });
  const catalog = new Map();
  const buttons = (element: HTMLElement) => [...element.querySelectorAll('button')];

  it('cannot export nothing', async () => {
    TestBed.configureTestingModule({ providers: provideFakePorts() });
    const fixture = TestBed.createComponent(ExportScreen);
    await fixture.whenStable();

    expect(buttons(fixture.nativeElement).every((button) => button.disabled)).toBe(true);
  });

  it('cannot export without a catalog, and says why', async () => {
    TestBed.configureTestingModule({
      providers: provideFakePorts({
        session: { load: () => Promise.resolve(tally), save: vi.fn(), clear: vi.fn() },
      }),
    });
    const fixture = TestBed.createComponent(ExportScreen);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(buttons(element).every((button) => button.disabled)).toBe(true);
    expect(element.textContent).toContain('sans catalogue');
  });

  it('hands a CSV file to the export port', async () => {
    const exportFile = vi.fn(() => Promise.resolve());
    TestBed.configureTestingModule({
      providers: provideFakePorts({
        catalog: { load: () => Promise.resolve(catalog) },
        session: { load: () => Promise.resolve(tally), save: vi.fn(), clear: vi.fn() },
        exporter: { exportFile },
      }),
    });
    const fixture = TestBed.createComponent(ExportScreen);
    await fixture.whenStable();

    buttons(fixture.nativeElement)[0]?.click();
    await fixture.whenStable();

    expect(exportFile).toHaveBeenCalledWith(
      expect.stringMatching(/^tcg-scanner-.*\.csv$/),
      expect.stringContaining('OP99-001'),
      'text/csv',
    );
  });
});
