import { TestBed } from '@angular/core/testing';
import { CameraError, type CameraPort } from '../../application/ports/camera.port';
import { provideFakePorts } from '../testing/fake-ports';
import { ScanScreen } from './scan.screen';

describe('ScanScreen', () => {
  const camera = (start: CameraPort['start']): CameraPort => ({
    start,
    stop: vi.fn(() => Promise.resolve()),
    snapshot: () => undefined,
    captureArea: () => Promise.resolve(undefined),
  });
  const create = async (port: CameraPort) => {
    TestBed.configureTestingModule({ providers: provideFakePorts({ camera: port }) });
    const fixture = TestBed.createComponent(ScanScreen);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const button = (text: string) =>
      [...element.querySelectorAll('button')].find((b) => b.textContent?.includes(text));
    return { fixture, element, button };
  };

  it('starts with a stopped camera and a single way to start it', async () => {
    const { element } = await create(camera(() => Promise.resolve()));

    expect(element.querySelector('.banner')?.textContent).toContain('Caméra arrêtée');
    expect(element.querySelector('.actions')?.textContent).toContain('Démarrer la caméra');
  });

  it('offers to calibrate once the camera runs', async () => {
    const { fixture, element, button } = await create(camera(() => Promise.resolve()));

    button('Démarrer')?.click();
    await fixture.whenStable();

    expect(element.querySelector('.banner')?.textContent).toContain('Videz le cadre');
    expect(button('Calibrer le fond')).toBeDefined();
    expect(button('Arrêter')).toBeDefined();
  });

  it('shows a message when camera access is refused', async () => {
    const refusing = camera(() => Promise.reject(new CameraError('permission-denied')));
    const { fixture, element, button } = await create(refusing);

    button('Démarrer')?.click();
    await fixture.whenStable();

    expect(element.querySelector('.banner')?.textContent).toContain('refusé');
  });

  it('opens the diagnostic sheet, where the test photos are switched on', async () => {
    const { fixture, element } = await create(camera(() => Promise.resolve()));

    element.querySelector<HTMLButtonElement>('button[aria-label="Diagnostic"]')?.click();
    await fixture.whenStable();
    const sheet = element.querySelector('dialog');

    expect(sheet?.hasAttribute('open')).toBe(true);
    expect(sheet?.textContent).toContain('Photographier chaque carte');
    expect(sheet?.querySelector('button[aria-label="Fermer"]')).not.toBeNull();
  });

  it('releases the camera when the screen is left', async () => {
    const working = camera(() => Promise.resolve());
    const { fixture } = await create(working);

    fixture.destroy();

    expect(working.stop).toHaveBeenCalled();
  });
});
