/**
 * The Solébrise catalog built from the component APIs only (no renderer).
 * Used on the server, where @a2ui/agent turns it into the model prompt and
 * validates the model's answer against it.
 */
import { Catalog } from '@a2ui/web_core';
import { CATALOG_ID, COMPONENT_APIS } from './apis';

export const PROTOCOL_VERSION = '1.0';

export function createApiCatalog(): Catalog<(typeof COMPONENT_APIS)[number]> {
  return new Catalog(CATALOG_ID, PROTOCOL_VERSION, [...COMPONENT_APIS], []);
}
