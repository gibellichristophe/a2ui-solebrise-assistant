/**
 * Everything the server asks of @a2ui/agent, in the order of a turn:
 * 1. createTurnProcessor checks that the browser renders the Solébrise catalog, then prepares
 *    the turn. Its `promptSnippet` describes the catalog to the model (step 2, in prompt.ts).
 * 3. readAnswer reads the model's whole answer and checks every A2UI block against the catalog.
 */
import {
  A2uiGenerator,
  CatalogConfig,
  readRendererCapabilities,
  type A2uiRequestProcessor,
  type ResponsePart,
} from '@a2ui/agent';
import type { AgentPart, AnswerReading } from '@/types';
import { CATALOG_ID } from '../catalog/apis';
import { createApiCatalog } from '../catalog/catalog';

export class CapabilitiesError extends Error {
  override readonly name = 'CapabilitiesError';
}

/** Built once with the Solébrise catalog, then shared by every turn. */
const generator = new A2uiGenerator([new CatalogConfig(createApiCatalog())]);

/**
 * 1. The handshake: the browser lists the catalogs it can display. When ours is one of
 * them, the turn is prepared with our own copy of it: catalogs sent by the browser are
 * never used, since their definitions would end up in the system prompt.
 */
export function createTurnProcessor(metadata: unknown): A2uiRequestProcessor {
  let catalogIds: readonly string[] = [];
  try {
    catalogIds = readRendererCapabilities(metadata, '1.0')?.['1.0']?.supportedCatalogIds ?? [];
  } catch (error) {
    console.warn('[agent] malformed renderer capabilities', error);
  }
  if (!catalogIds.includes(CATALOG_ID)) {
    throw new CapabilitiesError('Ce client ne sait pas afficher le catalogue Solébrise.');
  }
  return generator.createProcessor({ '1.0': { supportedCatalogIds: [CATALOG_ID] } });
}

/**
 * 3. Reads the whole answer: its text and its A2UI messages, checked against the catalog.
 * When a block is invalid, no UI is kept: only the text read before it, and the error.
 */
export function readAnswer(processor: A2uiRequestProcessor, answer: string): AnswerReading {
  try {
    return { ok: true, parts: toAgentParts(processor.parseResponse(answer)) };
  } catch (error) {
    // The SDK attaches to its error what it could read before the invalid block.
    const partial = (error as { partialResults?: ResponsePart[] } | null)?.partialResults ?? [];
    const textParts = toAgentParts(partial.filter(part => part.type === 'text'));
    return { ok: false, error: error instanceof Error ? error.message : String(error), textParts };
  }
}

/** From the SDK's parts to ours, without empty texts or empty A2UI blocks. */
function toAgentParts(parts: readonly ResponsePart[]): AgentPart[] {
  return parts.flatMap((part): AgentPart[] => {
    if (part.type === 'a2ui') return part.a2ui.length > 0 ? [{ type: 'a2ui', messages: part.a2ui }] : [];
    const text = part.text.trim();
    return text ? [{ type: 'text', text }] : [];
  });
}
