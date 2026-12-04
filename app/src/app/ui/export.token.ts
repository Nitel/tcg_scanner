import { InjectionToken } from '@angular/core';
import type { ExportPort } from '../application/ports/export.port';

export const EXPORT_PORT = new InjectionToken<ExportPort>('ExportPort');
