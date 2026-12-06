import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { LocalStorageJournalAdapter } from './infrastructure/local-storage-journal.adapter';
import { ShareExportAdapter } from './infrastructure/share-export.adapter';
import { JsonCatalogAdapter } from './infrastructure/json-catalog.adapter';
import { IndexedDbSessionStorageAdapter } from './infrastructure/indexeddb-session-storage.adapter';
import { MlKitOcrAdapter } from './infrastructure/mlkit-ocr.adapter';
import { FilesystemPhotoStoreAdapter } from './infrastructure/filesystem-photo-store.adapter';
import { WebCameraAdapter } from './infrastructure/web-camera.adapter';
import { ZoneCardDetectorAdapter } from './infrastructure/zone-card-detector.adapter';
import { CAMERA_PORT } from './ui/camera.token';
import { CARD_DETECTOR_PORT } from './ui/card-detector.token';
import { CATALOG_PORT } from './ui/catalog.token';
import { EXPORT_PORT } from './ui/export.token';
import { JOURNAL_PORT } from './ui/journal.token';
import { PHOTO_STORE_PORT } from './ui/photo-store.token';
import { OCR_PORT } from './ui/ocr.token';
import { SESSION_STORAGE_PORT } from './ui/session-storage.token';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    { provide: CAMERA_PORT, useClass: WebCameraAdapter },
    { provide: CARD_DETECTOR_PORT, useClass: ZoneCardDetectorAdapter },
    { provide: PHOTO_STORE_PORT, useClass: FilesystemPhotoStoreAdapter },
    { provide: OCR_PORT, useClass: MlKitOcrAdapter },
    { provide: SESSION_STORAGE_PORT, useClass: IndexedDbSessionStorageAdapter },
    { provide: CATALOG_PORT, useClass: JsonCatalogAdapter },
    { provide: EXPORT_PORT, useClass: ShareExportAdapter },
    { provide: JOURNAL_PORT, useClass: LocalStorageJournalAdapter },
  ],
};
