import { InjectionToken } from '@angular/core';
import type { SessionStoragePort } from '../application/ports/session-storage.port';

export const SESSION_STORAGE_PORT = new InjectionToken<SessionStoragePort>('SessionStoragePort');
