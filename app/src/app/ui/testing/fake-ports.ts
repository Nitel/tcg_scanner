import type { Provider } from '@angular/core';
import type { CameraPort } from '../../application/ports/camera.port';
import type { CardDetectorPort } from '../../application/ports/card-detector.port';
import type { CatalogPort } from '../../application/ports/catalog.port';
import type { ExportPort } from '../../application/ports/export.port';
import type { JournalPort } from '../../application/ports/journal.port';
import type { OcrPort } from '../../application/ports/ocr.port';
import type { PhotoStorePort } from '../../application/ports/photo-store.port';
import type { SessionStoragePort } from '../../application/ports/session-storage.port';
import { CAMERA_PORT } from '../camera.token';
import { CARD_DETECTOR_PORT } from '../card-detector.token';
import { CATALOG_PORT } from '../catalog.token';
import { EXPORT_PORT } from '../export.token';
import { JOURNAL_PORT } from '../journal.token';
import { OCR_PORT } from '../ocr.token';
import { PHOTO_STORE_PORT } from '../photo-store.token';
import { SESSION_STORAGE_PORT } from '../session-storage.token';

export interface FakePorts {
  camera: CameraPort;
  detector: CardDetectorPort;
  catalog: CatalogPort;
  exporter: ExportPort;
  journal: JournalPort;
  ocr: OcrPort;
  photos: PhotoStorePort;
  session: SessionStoragePort;
}

/** Ports that do nothing, to build the screens in tests. Override the ones a test cares about. */
export function provideFakePorts(overrides: Partial<FakePorts> = {}): Provider[] {
  const ports: FakePorts = {
    camera: {
      start: () => Promise.resolve(),
      stop: () => Promise.resolve(),
      snapshot: () => undefined,
      captureArea: () => Promise.resolve(undefined),
    },
    detector: {
      zoneFor: () => ({ x: 0, y: 0, width: 1, height: 1 }),
      calibrate: () => undefined,
      observe: () => undefined,
    },
    catalog: { load: () => Promise.resolve(undefined) },
    exporter: { exportFile: () => Promise.resolve() },
    journal: { load: () => [], save: () => undefined },
    ocr: { recognizeText: () => Promise.resolve([]) },
    photos: { save: () => Promise.resolve() },
    session: {
      load: () => Promise.resolve(undefined),
      save: () => Promise.resolve(),
      clear: () => Promise.resolve(),
    },
    ...overrides,
  };
  return [
    { provide: CAMERA_PORT, useValue: ports.camera },
    { provide: CARD_DETECTOR_PORT, useValue: ports.detector },
    { provide: CATALOG_PORT, useValue: ports.catalog },
    { provide: EXPORT_PORT, useValue: ports.exporter },
    { provide: JOURNAL_PORT, useValue: ports.journal },
    { provide: OCR_PORT, useValue: ports.ocr },
    { provide: PHOTO_STORE_PORT, useValue: ports.photos },
    { provide: SESSION_STORAGE_PORT, useValue: ports.session },
  ];
}
