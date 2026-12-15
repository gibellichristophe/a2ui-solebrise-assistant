import { describe, expect, it, vi } from 'vitest';
import { CATALOG_ID } from '../../catalog/apis';
import { CapabilitiesError } from '../a2ui';
import { runAgentTurn } from '../run-turn';
import type { AgentPart, LlmMessage } from '@/types';

const metadata = { a2uiRendererCapabilities: { '1.0': { supportedCatalogIds: [CATALOG_ID] } } };
const history = [{ role: 'user' as const, content: 'Quels sont les chiffres clés ?' }];

const VALID_ANSWER = `Voici les chiffres clés de Solébrise en 2025.
<a2ui>
surface("answer")
title = Text("Solébrise en chiffres", "title")
f1 = KeyFigure("2,4 Md€", "Chiffre d'affaires 2025")
f2 = KeyFigure("≈ 6 200", "Collaborateurs")
figures = Row([f1, f2])
ask = Button("Voir les activités", Event("ask", {question: "Quelles sont les activités ?"}, userMessage="Quelles sont les activités ?"))
root = Column([title, figures, ask])
</a2ui>`;

const INVALID_ANSWER = `Réponse.
<a2ui>
surface("answer")
root = Carousel([])
</a2ui>`;

function componentsOf(parts: readonly AgentPart[]): Array<{ component: string }> {
  return parts.flatMap(part =>
    part.type === 'a2ui'
      ? (part.messages as unknown as Array<Record<string, unknown>>).flatMap(message => {
          // v1.0: createSurface carries the components inline; later changes use updateComponents.
          const body = (message.createSurface ?? message.updateComponents) as
            | { components?: Array<{ component: string }> }
            | undefined;
          return body?.components ?? [];
        })
      : [],
  );
}

describe('runAgentTurn', () => {
  it('returns the text and the validated A2UI messages', async () => {
    const complete = vi.fn(async (_: readonly LlmMessage[]) => VALID_ANSWER);
    const result = await runAgentTurn({ history, metadata }, complete);

    expect(complete).toHaveBeenCalledTimes(1);
    expect(result.uiError).toBeUndefined();
    expect(result.parts[0]).toEqual({ type: 'text', text: "Voici les chiffres clés de Solébrise en 2025." });
    expect(componentsOf(result.parts).map(c => c.component)).toEqual(
      expect.arrayContaining(['Column', 'Text', 'Row', 'KeyFigure', 'Button']),
    );
  });

  it('sends the system prompt with the Solébrise data and the catalog, then the history', async () => {
    const complete = vi.fn(async (_: readonly LlmMessage[]) => VALID_ANSWER);
    await runAgentTurn({ history, metadata }, complete);

    const [system, ...rest] = complete.mock.calls[0][0];
    expect(system.role).toBe('system');
    expect(system.content).toContain('## Données Solébrise');
    expect(system.content).toContain('KeyFigure');
    expect(rest).toEqual(history);
  });

  it('uses the page prompt in page mode', async () => {
    const complete = vi.fn(async (_: readonly LlmMessage[]) => VALID_ANSWER);
    await runAgentTurn({ history, metadata, mode: 'page' }, complete);

    const system = complete.mock.calls[0][0][0].content;
    expect(system).toContain('HeroBanner');
    expect(system).toContain('surface("page")');
  });

  it('refuses a renderer without the Solébrise catalog before calling the model', async () => {
    const complete = vi.fn(async (_: readonly LlmMessage[]) => VALID_ANSWER);
    const other = { a2uiRendererCapabilities: { '1.0': { supportedCatalogIds: ['https://example.com/other.json'] } } };

    await expect(runAgentTurn({ history, metadata: other }, complete)).rejects.toBeInstanceOf(CapabilitiesError);
    expect(complete).not.toHaveBeenCalled();
  });

  it('asks the model to repair an invalid UI once', async () => {
    const complete = vi.fn<(messages: readonly LlmMessage[]) => Promise<string>>()
      .mockResolvedValueOnce(INVALID_ANSWER)
      .mockResolvedValueOnce(VALID_ANSWER);

    const result = await runAgentTurn({ history, metadata }, complete);

    expect(complete).toHaveBeenCalledTimes(2);
    const repairTurn = complete.mock.calls[1][0].at(-1);
    expect(repairTurn?.content).toContain('invalide');
    expect(result.uiError).toBeUndefined();
    expect(componentsOf(result.parts).length).toBeGreaterThan(0);
  });

  it('falls back to the text when the UI stays invalid', async () => {
    const complete = vi.fn(async (_: readonly LlmMessage[]) => INVALID_ANSWER);
    const result = await runAgentTurn({ history, metadata }, complete);

    expect(complete).toHaveBeenCalledTimes(2);
    expect(result.uiError).toBeTruthy();
    expect(result.parts.every(part => part.type === 'text')).toBe(true);
  });

  it('keeps the first answer text when the repair call fails', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const complete = vi.fn<(messages: readonly LlmMessage[]) => Promise<string>>()
      .mockResolvedValueOnce(INVALID_ANSWER)
      .mockRejectedValueOnce(new Error('quota'));

    const result = await runAgentTurn({ history, metadata }, complete);

    expect(result.parts).toEqual([{ type: 'text', text: 'Réponse.' }]);
    expect(result.uiError).toBeTruthy();
  });

  it('stops when the client leaves during the repair call', async () => {
    const complete = vi.fn<(messages: readonly LlmMessage[]) => Promise<string>>()
      .mockResolvedValueOnce(INVALID_ANSWER)
      .mockRejectedValueOnce(new DOMException('The operation was aborted.', 'AbortError'));

    await expect(runAgentTurn({ history, metadata }, complete)).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('accepts a plain text answer without UI', async () => {
    const complete = vi.fn(async (_: readonly LlmMessage[]) => 'Je ne peux répondre qu’aux questions sur Solébrise.');
    const result = await runAgentTurn({ history, metadata }, complete);

    expect(result.parts).toEqual([{ type: 'text', text: 'Je ne peux répondre qu’aux questions sur Solébrise.' }]);
  });
});
