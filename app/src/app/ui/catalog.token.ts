import { InjectionToken } from '@angular/core';
import type { CatalogPort } from '../application/ports/catalog.port';

export const CATALOG_PORT = new InjectionToken<CatalogPort>('CatalogPort');
