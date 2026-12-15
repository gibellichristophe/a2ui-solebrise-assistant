import { NextResponse } from 'next/server';
import { CapabilitiesError } from '@/lib/agent/a2ui';
import { runAgentTurn } from '@/lib/agent/run-turn';
import { ChatRequestSchema } from '@/lib/chat/schema';
import { ConfigError, readServerConfig } from '@/lib/env';
import { createRateLimiter } from '@/lib/http/rate-limit';
import { createOpenRouterComplete, OpenRouterError } from '@/lib/llm/openrouter';
import type { ApiResponse, ChatResponseData, ServerConfig, TurnInput } from '@/types';

export const runtime = 'nodejs';
// Up to two model calls of 90 s each (answer + repair).
export const maxDuration = 180;

const MAX_BODY_BYTES = 32_000;
// The free tier allows 20 requests a minute: a turn may use two (answer + repair).
const limiter = createRateLimiter({ limit: 8, windowMs: 60_000 });

function fail(status: number, error: string, headers?: HeadersInit) {
  return NextResponse.json<ApiResponse<never>>({ success: false, error }, { status, headers });
}

function clientKey(request: Request): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
}

/** AbortSignal.timeout() rejects the model call with a TimeoutError, a client that leaves with an AbortError. */
function isAbort(error: unknown, name: 'TimeoutError' | 'AbortError'): boolean {
  return error instanceof DOMException && error.name === name;
}

/** HTTP status and user message for an error; the details stay in the server log. */
function describeError(error: unknown): { readonly status: number; readonly message: string } {
  if (error instanceof ConfigError) {
    console.error('[chat] configuration', error.message);
    return { status: 500, message: 'Le serveur n’est pas configuré : renseignez OPENROUTER_API_KEY dans .env.local.' };
  }
  if (error instanceof CapabilitiesError) return { status: 400, message: error.message };
  if (error instanceof OpenRouterError) return { status: error.status === 429 ? 429 : 502, message: error.message };
  if (isAbort(error, 'TimeoutError')) {
    console.warn('[chat] model timeout');
    return { status: 504, message: 'Le modèle met trop de temps à répondre. Réessayez.' };
  }
  // The client left: nobody reads the answer, nothing to log.
  if (isAbort(error, 'AbortError')) return { status: 499, message: 'Requête annulée.' };
  console.error('[chat] unexpected error', error);
  return { status: 500, message: 'Une erreur est survenue. Réessayez.' };
}

/** Runs the turn, then sends the whole answer at once. The UI error details stay in the log. */
async function answerWhole(input: TurnInput, config: ServerConfig, signal: AbortSignal) {
  const result = await runAgentTurn(input, createOpenRouterComplete({ ...config, signal }));
  if (result.uiError) console.warn('[chat] UI rejected after repair', { error: result.uiError.slice(0, 300) });
  const data: ChatResponseData = { parts: result.parts, ...(result.uiError ? { uiError: 'invalid_ui' } : {}) };
  return NextResponse.json<ApiResponse<ChatResponseData>>({ success: true, data });
}

export async function POST(request: Request) {
  const rate = limiter(clientKey(request));
  if (!rate.allowed) {
    return fail(429, 'Trop de questions d’affilée : patientez un instant.', { 'Retry-After': String(rate.retryAfterSeconds) });
  }

  const declaredLength = Number(request.headers.get('content-length') ?? 0);
  if (declaredLength > MAX_BODY_BYTES) return fail(413, 'Requête trop volumineuse.');
  const raw = await request.text();
  if (Buffer.byteLength(raw, 'utf8') > MAX_BODY_BYTES) return fail(413, 'Requête trop volumineuse.');

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return fail(400, 'Requête invalide.');
  }

  const parsed = ChatRequestSchema.safeParse(json);
  if (!parsed.success) return fail(400, 'Requête invalide.');

  try {
    const config = readServerConfig();
    const input: TurnInput = { history: parsed.data.messages, metadata: parsed.data.metadata, mode: parsed.data.mode };
    return await answerWhole(input, config, request.signal);
  } catch (error) {
    const { status, message } = describeError(error);
    return fail(status, message);
  }
}
