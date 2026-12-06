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

  it('shows a message when camera access is refused', async () => {
    const refusing = camera(() => Promise.reject(new CameraError('permission-denied')));
    TestBed.configureTestingModule({ providers: provideFakePorts({ camera: refusing }) });
    const fixture = TestBed.createComponent(ScanScreen);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    element.querySelector('button')?.click();
    await fixture.whenStable();

    expect(element.querySelector('[role="alert"]')?.textContent).toContain('refusé');
  });

  it('releases the camera when the screen is left', async () => {
    const working = camera(() => Promise.resolve());
    TestBed.configureTestingModule({ providers: provideFakePorts({ camera: working }) });
    const fixture = TestBed.createComponent(ScanScreen);
    await fixture.whenStable();

    fixture.destroy();

    expect(working.stop).toHaveBeenCalled();
  });
});
