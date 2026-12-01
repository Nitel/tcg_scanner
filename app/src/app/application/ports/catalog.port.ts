import type { Catalog } from '../../domain/catalog';

/** Local card catalog (ADR 004). */
export interface CatalogPort {
  /** `undefined` when no usable catalog was built into the app. */
  load(): Promise<Catalog | undefined>;
}
