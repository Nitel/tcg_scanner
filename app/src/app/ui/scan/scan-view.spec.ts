import type { PreviewState } from '../../application/camera-preview';
import { INITIAL_READING_STATE, type ReadingState } from '../../application/card-reading';
import { INITIAL_SCAN_STATE, type ScanState } from '../../application/card-scan';
import { INITIAL_CAPTURE_STATE, type EvalCaptureState } from '../../application/eval-capture';
import { parseCardNumber } from '../../domain/card-number';
import { scanView, type ScanViewInput } from './scan-view';

const RUNNING: PreviewState = { status: 'running', stats: undefined };

/** A calibrated camera with an empty zone, changed by the test. */
const input = (changes: Partial<ScanViewInput> = {}): ScanViewInput => ({
  preview: RUNNING,
  cameraFailure: undefined,
  scan: { ...INITIAL_SCAN_STATE, calibration: 'done' },
  reading: INITIAL_READING_STATE,
  capture: INITIAL_CAPTURE_STATE,
  unreadableFlash: false,
  ...changes,
});
const scan = (changes: Partial<ScanState>): ScanState => ({
  ...INITIAL_SCAN_STATE,
  calibration: 'done',
  ...changes,
});
const read = (changes: Partial<ReadingState> = {}): ReadingState => ({
  ...INITIAL_READING_STATE,
  cardNumber: parseCardNumber('OP18-001'),
  ...changes,
});
const capture = (changes: Partial<EvalCaptureState>): EvalCaptureState => ({
  ...INITIAL_CAPTURE_STATE,
  enabled: true,
  ...changes,
});

describe('scanView', () => {
  it.each([
    ['stopped', { status: 'stopped' } as PreviewState, 'Caméra arrêtée'],
    ['starting', { status: 'starting' } as PreviewState, 'Démarrage…'],
  ])('covers the image while the camera is %s', (_name, preview, pill) => {
    expect(scanView(input({ preview }))).toMatchObject({ pill, cover: 'stopped', tone: 'accent' });
  });

  it('explains a camera failure with its message', () => {
    const view = scanView(
      input({
        preview: { status: 'failed', reason: 'permission-denied' },
        cameraFailure: 'Accès refusé.',
      }),
    );

    expect(view).toMatchObject({
      tone: 'bad',
      title: 'Caméra indisponible',
      text: 'Accès refusé.',
    });
  });

  it('asks to calibrate before anything else', () => {
    const view = scanView(
      input({ scan: { ...INITIAL_SCAN_STATE, calibration: 'needed' }, reading: read() }),
    );

    expect(view).toMatchObject({ title: 'Videz le cadre', cover: 'calibrate', tone: 'accent' });
  });

  it('waits for a card when the zone is empty', () => {
    expect(scanView(input())).toMatchObject({ pill: 'Prêt', cover: 'none', zone: 'idle' });
  });

  it('flags a card that is not entirely in the zone', () => {
    const view = scanView(input({ scan: scan({ cardIncomplete: true }) }));

    expect(view).toMatchObject({ tone: 'warn', title: 'Carte incomplète' });
  });

  it('reads a card that is present, then confirms it is counted', () => {
    const present = scan({ cardPresent: true });

    expect(scanView(input({ scan: present }))).toMatchObject({ tone: 'warn', pill: 'Lecture…' });
    expect(scanView(input({ scan: present, reading: read() }))).toMatchObject({
      tone: 'good',
      zone: 'good',
      pill: 'Carte comptée',
    });
  });

  it('tells what to do during the test photos', () => {
    const present = scan({ cardPresent: true });

    expect(
      scanView(input({ scan: present, reading: read(), capture: capture({ done: false }) })).text,
    ).toContain('photo en cours');
    expect(
      scanView(input({ scan: present, reading: read(), capture: capture({ done: true }) })).text,
    ).toContain('Photo prise');
  });

  it('reports a reading engine that does not work', () => {
    const view = scanView(
      input({ scan: scan({ cardPresent: true }), reading: read({ failed: true }) }),
    );

    expect(view).toMatchObject({ tone: 'bad', title: 'Lecture impossible' });
  });

  it('shows an unreadable card only once it has left', () => {
    expect(scanView(input({ unreadableFlash: true }))).toMatchObject({
      tone: 'bad',
      title: 'Aucun numéro lu',
    });
    // A new card entering takes over.
    expect(
      scanView(input({ unreadableFlash: true, scan: scan({ cardPresent: true }) })),
    ).toMatchObject({
      pill: 'Lecture…',
    });
  });
});
