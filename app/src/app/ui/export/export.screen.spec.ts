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
  const saved = { load: () => Promise.resolve(tally), save: vi.fn(), clear: vi.fn() };

  const setup = async (overrides: Parameters<typeof provideFakePorts>[0] = {}) => {
    TestBed.configureTestingModule({ providers: provideFakePorts(overrides) });
    const fixture = TestBed.createComponent(ExportScreen);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const buttons = () => [...element.querySelectorAll('button')];
    const click = async (index: number) => {
      buttons()[index]?.click();
      await fixture.whenStable();
    };
    return { element, buttons, click };
  };

  it('cannot export nothing, and says so', async () => {
    const { element, buttons } = await setup();

    expect(buttons().every((button) => button.disabled)).toBe(true);
    expect(element.textContent).toContain('rien à exporter');
    expect(element.textContent).toContain('apparaîtra ici');
  });

  it('cannot export without a catalog, and says why', async () => {
    const { element, buttons } = await setup({ session: saved });

    expect(buttons().every((button) => button.disabled)).toBe(true);
    expect(element.textContent).toContain('sans catalogue');
    expect(element.querySelector('footer')?.textContent).toContain('absent');
  });

  it('previews the file and describes the catalog', async () => {
    const { element } = await setup({
      session: saved,
      catalog: { load: () => Promise.resolve(catalog) },
    });

    const preview = element.querySelector('pre')?.textContent ?? '';
    expect(preview).toContain('category;set_id;card_number');
    expect(preview).toContain('OP99-001');
    expect(element.querySelector('footer')?.textContent).toContain('0 cartes');
  });

  it('hands a CSV file to the export port', async () => {
    const exportFile = vi.fn(() => Promise.resolve());
    const { click } = await setup({
      session: saved,
      catalog: { load: () => Promise.resolve(catalog) },
      exporter: { exportFile },
    });

    await click(0);

    expect(exportFile).toHaveBeenCalledWith(
      expect.stringMatching(/^tcg-scanner-.*\.csv$/),
      expect.stringContaining('OP99-001'),
      'text/csv',
    );
  });

  it('says the share menu is open, and blocks a second export meanwhile', async () => {
    let finish: () => void = () => undefined;
    const exportFile = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    const { element, buttons, click } = await setup({
      session: saved,
      catalog: { load: () => Promise.resolve(catalog) },
      exporter: { exportFile },
    });

    await click(0);
    expect(element.textContent).toContain('Ouverture du menu de partage');
    expect(buttons().every((button) => button.disabled)).toBe(true);
    finish();
  });

  it('reports a failed export', async () => {
    const { element, click } = await setup({
      session: saved,
      catalog: { load: () => Promise.resolve(catalog) },
      exporter: { exportFile: () => Promise.reject(new Error('no share')) },
    });

    await click(1);

    expect(element.querySelector('[role="alert"]')?.textContent).toContain('a échoué');
  });
});
