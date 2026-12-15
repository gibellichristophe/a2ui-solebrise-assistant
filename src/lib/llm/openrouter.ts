/**
 * Minimal OpenRouter chat completion client (server only): one call, the whole answer.
 * Docs: https://openrouter.ai/docs/api-reference/chat-completion
 */
import { z } from 'zod';
import type { LlmMessage, OpenRouterOptions } from '@/types';

export const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Reasoning models spend part of this budget thinking before they answer.
const MAX_OUTPUT_TOKENS = 4000;
const TEMPERATURE = 0.3;
// A whole page can take a while with the free models.
const TIMEOUT_MS = 90_000;

const CompletionSchema = z.object({
  /** The model that answered: with fallbacks, it may not be the first one. */
  model: z.string().optional(),
  choices: z
    .array(z.object({ finish_reason: z.string().nullish(), message: z.object({ content: z.string().nullish() }) }))
    .min(1),
});

/** Reasoning models can spend the whole token budget thinking, and write nothing. */
const BUDGET_SPENT = 'Le modèle a réfléchi sans finir sa réponse. Réessayez.';
const EMPTY_ANSWER = 'Réponse vide du modèle.';

export class OpenRouterError extends Error {
  override readonly name = 'OpenRouterError';
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

function userMessageForStatus(status: number): string {
  if (status === 401 || status === 403) return 'Clé OpenRouter refusée : vérifiez OPENROUTER_API_KEY.';
  if (status === 402) return 'Crédits OpenRouter insuffisants pour ce modèle.';
  if (status === 429) return 'Quota du modèle gratuit atteint : réessayez dans un moment.';
  return 'Le service de modèle ne répond pas correctement.';
}

function withTimeout(signal: AbortSignal | undefined, ms: number): AbortSignal {
  const timeout = AbortSignal.timeout(ms);
  return signal ? AbortSignal.any([signal, timeout]) : timeout;
}

function requestBody(options: OpenRouterOptions, messages: readonly LlmMessage[]): string {
  const models = [options.model, ...(options.fallbackModels ?? [])];
  return JSON.stringify({
    // `models` lets OpenRouter fall back to the next model when one fails.
    ...(models.length > 1 ? { models } : { model: options.model }),
    messages,
    max_tokens: MAX_OUTPUT_TOKENS,
    temperature: TEMPERATURE,
    ...(options.reasoningEffort ? { reasoning: { effort: options.reasoningEffort } } : {}),
  });
}

/** Sends the conversation and returns the model's whole answer. */
export function createOpenRouterComplete(options: OpenRouterOptions) {
  return async function complete(messages: readonly LlmMessage[]): Promise<string> {
    const response = await (options.fetchImpl ?? fetch)(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${options.apiKey}`,
        'Content-Type': 'application/json',
        'X-Title': 'A2UI Solebrise Assistant',
      },
      body: requestBody(options, messages),
      signal: withTimeout(options.signal, TIMEOUT_MS),
    });

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      console.error('[openrouter] request failed', { status: response.status, body: body.slice(0, 500) });
      throw new OpenRouterError(userMessageForStatus(response.status), response.status);
    }

    const parsed = CompletionSchema.safeParse(await response.json().catch(() => undefined));
    if (!parsed.success) {
      console.error('[openrouter] unreadable answer');
      throw new OpenRouterError(EMPTY_ANSWER, 502);
    }
    const [choice] = parsed.data.choices;
    const content = choice.message.content?.trim();
    if (!content) {
      console.error('[openrouter] empty answer', { model: parsed.data.model, finishReason: choice.finish_reason });
      throw new OpenRouterError(choice.finish_reason === 'length' ? BUDGET_SPENT : EMPTY_ANSWER, 502);
    }
    return content;
  };
}
