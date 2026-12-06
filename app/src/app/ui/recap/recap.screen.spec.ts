import { TestBed } from '@angular/core/testing';
import { parseCardNumber } from '../../domain/card-number';
import type { CatalogCard } from '../../domain/catalog-card';
import { addToTally, EMPTY_TALLY, type Tally } from '../../domain/tally';
import { provideFakePorts } from '../testing/fake-ports';
import { RecapScreen } from './recap.screen';

describe('RecapScreen', () => {
  const number = (value: string) => parseCardNumber(value)!;
  const en = (value: string) => ({ cardNumber: number(value), language: 'en' as const });
  const entry = (value: string, setId: string): [ReturnType<typeof number>, CatalogCard] => [
    number(value),
    { cardNumber: number(value), setId, products: [setId], colors: ['red'], rarity: 'C' },
  ];

  /** The screen, with a saved tally and what the ports are asked to save. */
  const setup = async (tally: Tally, withCatalog = false) => {
    const save = vi.fn(() => Promise.resolve());
    const clear = vi.fn(() => Promise.resolve());
    TestBed.configureTestingModule({
      providers: provideFakePorts({
        session: { load: () => Promise.resolve(tally), save, clear },
        catalog: {
          load: () =>
            Promise.resolve(
              withCatalog
                ? new Map([entry('OP99-001', 'OP99'), entry('OP99-002', 'OP99')])
                : undefined,
            ),
        },
      }),
    });
    const fixture = TestBed.createComponent(RecapScreen);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const click = async (selector: string, text?: string) => {
      const buttons = [...element.querySelectorAll<HTMLButtonElement>(selector)];
      const button = text ? buttons.find((b) => b.textContent?.includes(text)) : buttons[0];
      button?.click();
      await fixture.whenStable();
    };
    return { element, save, clear, click };
  };

  it('says so when nothing was counted', async () => {
    const { element } = await setup(EMPTY_TALLY);

    expect(element.textContent).toContain('Aucune carte comptée');
  });

  it('lists the cards grouped by set, unknown ones apart', async () => {
    const { element } = await setup(
      [en('OP99-001'), en('XX01-001')].reduce(addToTally, EMPTY_TALLY),
      true,
    );

    expect([...element.querySelectorAll('h2')].map((h) => h.textContent?.trim())).toEqual([
      'OP99',
      'Hors catalogue',
    ]);
  });

  it('removes one copy without asking when several remain', async () => {
    const { element, save, click } = await setup(
      [en('OP99-001'), en('OP99-001')].reduce(addToTally, EMPTY_TALLY),
    );

    await click('button[aria-label^="Retirer un exemplaire"]');

    expect(element.querySelector('dialog[open]')).toBeNull();
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({ lines: [expect.objectContaining({ quantity: 1 })] }),
    );
  });

  it('asks before removing the last copy, and keeps it when cancelled', async () => {
    const { element, save, click } = await setup(addToTally(EMPTY_TALLY, en('OP99-001')));

    await click('button[aria-label^="Retirer un exemplaire"]');
    expect(element.querySelector('dialog')?.textContent).toContain('dernier exemplaire');
    await click('dialog button', 'Annuler');

    expect(save).not.toHaveBeenCalled();
    expect(element.querySelector('tbody, .row')?.textContent).toContain('OP99-001');
  });

  it('removes the last copy once confirmed', async () => {
    const { save, click } = await setup(addToTally(EMPTY_TALLY, en('OP99-001')));

    await click('button[aria-label^="Retirer un exemplaire"]');
    await click('dialog button', 'Retirer');

    expect(save).toHaveBeenCalledWith(expect.objectContaining({ lines: [] }));
  });

  it('shows the progress of each set and the missing numbers', async () => {
    const { element, click } = await setup(addToTally(EMPTY_TALLY, en('OP99-001')), true);

    await click('.seg button', 'Sets');
    expect(element.querySelector('.set-head')?.textContent).toContain('1 / 2');
    await click('button.set');

    expect(element.querySelector('dialog')?.textContent).toContain('OP99-002');
  });

  it('erases everything only after a confirmation', async () => {
    const { clear, click } = await setup(addToTally(EMPTY_TALLY, en('OP99-001')));

    await click('footer button', 'Remettre à zéro');
    expect(clear).not.toHaveBeenCalled();
    await click('dialog button', 'Effacer');

    expect(clear).toHaveBeenCalled();
  });
});
