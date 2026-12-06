import { TestBed } from '@angular/core/testing';
import { parseCardNumber } from '../../domain/card-number';
import { addToTally, EMPTY_TALLY } from '../../domain/tally';
import { provideFakePorts } from '../testing/fake-ports';
import { RecapScreen } from './recap.screen';

describe('RecapScreen', () => {
  const card = { cardNumber: parseCardNumber('OP99-001')!, language: 'en' as const };

  it('says so when nothing was counted', async () => {
    TestBed.configureTestingModule({ providers: provideFakePorts() });
    const fixture = TestBed.createComponent(RecapScreen);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Aucune carte comptée');
  });

  it('lists the saved cards and saves a manual correction', async () => {
    const saved = [card, card].reduce(addToTally, EMPTY_TALLY);
    const save = vi.fn(() => Promise.resolve());
    TestBed.configureTestingModule({
      providers: provideFakePorts({
        session: { load: () => Promise.resolve(saved), save, clear: () => Promise.resolve() },
      }),
    });
    const fixture = TestBed.createComponent(RecapScreen);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('tbody')?.textContent).toContain('OP99-001');
    element
      .querySelector<HTMLButtonElement>('button[aria-label^="Retirer un exemplaire"]')
      ?.click();
    await fixture.whenStable();

    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({ lines: [expect.objectContaining({ quantity: 1 })] }),
    );
  });
});
