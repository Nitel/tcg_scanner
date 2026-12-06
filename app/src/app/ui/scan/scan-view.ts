import type { PreviewState } from '../../application/camera-preview';
import type { ReadingState } from '../../application/card-reading';
import type { ScanState } from '../../application/card-scan';
import type { EvalCaptureState } from '../../application/eval-capture';

export type Tone = 'accent' | 'good' | 'warn' | 'bad';

/** What the scan screen shows for the current situation. */
export interface ScanView {
  readonly tone: Tone;
  readonly pill: string;
  readonly title: string;
  readonly text: string;
  /** Colour of the corners of the aiming zone. */
  readonly zone: 'idle' | 'warn' | 'good' | 'bad';
  /** Veil over the camera image: the camera is off, or the empty zone must be calibrated. */
  readonly cover: 'none' | 'stopped' | 'calibrate';
}

export interface ScanViewInput {
  readonly preview: PreviewState;
  /** Message of a camera failure, if any. */
  readonly cameraFailure: string | undefined;
  readonly scan: ScanState;
  readonly reading: ReadingState;
  readonly capture: EvalCaptureState;
  /** A card has just left without its number being read. */
  readonly unreadableFlash: boolean;
}

/** Decides what to tell the user, from the camera, the detection and the reading (ADR 021). */
export function scanView(input: ScanViewInput): ScanView {
  const { preview, cameraFailure, scan, reading, capture } = input;

  if (preview.status === 'failed') {
    return {
      tone: 'bad',
      pill: 'Caméra',
      title: 'Caméra indisponible',
      text: cameraFailure ?? 'Impossible de démarrer la caméra.',
      zone: 'idle',
      cover: 'stopped',
    };
  }
  if (preview.status === 'starting') {
    return {
      tone: 'accent',
      pill: 'Démarrage…',
      title: 'Démarrage de la caméra',
      text: 'Un instant.',
      zone: 'idle',
      cover: 'stopped',
    };
  }
  if (preview.status === 'stopped') {
    return {
      tone: 'accent',
      pill: 'Caméra arrêtée',
      title: 'Caméra arrêtée',
      text: 'Touchez « Démarrer la caméra ».',
      zone: 'idle',
      cover: 'stopped',
    };
  }
  if (scan.calibration !== 'done') {
    return {
      tone: 'accent',
      pill: 'Calibration',
      title: 'Videz le cadre',
      text: 'Puis touchez « Calibrer le fond ».',
      zone: 'idle',
      cover: 'calibrate',
    };
  }

  const base = { cover: 'none' } as const;
  if (scan.cardPresent) {
    if (reading.failed) {
      return {
        ...base,
        tone: 'bad',
        pill: 'Erreur',
        title: 'Lecture impossible',
        text: 'La lecture de texte ne fonctionne pas sur cet appareil.',
        zone: 'bad',
      };
    }
    if (reading.cardNumber) {
      const text = !capture.enabled
        ? 'Retirez-la, posez la suivante.'
        : capture.done
          ? 'Photo prise : retirez la carte.'
          : 'Ne bougez pas, photo en cours…';
      return {
        ...base,
        tone: 'good',
        pill: 'Carte comptée',
        title: 'Carte comptée',
        text,
        zone: 'good',
      };
    }
    return {
      ...base,
      tone: 'warn',
      pill: 'Lecture…',
      title: 'Lecture en cours',
      text: 'Ne bougez pas la carte.',
      zone: 'warn',
    };
  }
  if (input.unreadableFlash) {
    return {
      ...base,
      tone: 'bad',
      pill: 'Illisible',
      title: 'Aucun numéro lu',
      text: 'Retournez la carte ou replacez-la dans le cadre.',
      zone: 'bad',
    };
  }
  if (scan.cardIncomplete) {
    return {
      ...base,
      tone: 'warn',
      pill: 'Carte incomplète',
      title: 'Carte incomplète',
      text: 'Placez la carte entière dans le cadre.',
      zone: 'warn',
    };
  }
  return {
    ...base,
    tone: 'accent',
    pill: 'Prêt',
    title: 'Posez une carte',
    text: 'Placez-la entière dans le cadre.',
    zone: 'idle',
  };
}
