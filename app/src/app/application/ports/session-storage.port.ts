import type { Tally } from '../../domain/tally';

/** Local persistence of the current session (ADR 003). */
export interface SessionStoragePort {
  /** `undefined` when nothing is saved. Rejects when the saved data cannot be read. */
  load(): Promise<Tally | undefined>;
  save(tally: Tally): Promise<void>;
  clear(): Promise<void>;
}
