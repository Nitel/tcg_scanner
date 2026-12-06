import { InjectionToken } from '@angular/core';
import type { JournalPort } from '../application/ports/journal.port';

export const JOURNAL_PORT = new InjectionToken<JournalPort>('JournalPort');
