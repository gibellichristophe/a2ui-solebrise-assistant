/**
 * Server-side shapes: configuration, model client, rate limit.
 * Types only: the values (API key included) are read in src/lib/env.ts, on the server.
 */

/** For reasoning models: lower means a shorter wait before the answer starts. */
export type ReasoningEffort = 'low' | 'medium' | 'high';

export interface ServerConfig {
  readonly apiKey: string;
  readonly model: string;
  readonly fallbackModels: readonly string[];
  readonly reasoningEffort?: ReasoningEffort;
}

export interface OpenRouterOptions {
  readonly apiKey: string;
  readonly model: string;
  readonly fallbackModels?: readonly string[];
  /** For reasoning models; ignored by the others. */
  readonly reasoningEffort?: ReasoningEffort;
  readonly fetchImpl?: typeof fetch;
  /** Aborts the call, e.g. when the client leaves: the model stops generating (and billing). */
  readonly signal?: AbortSignal;
}

export interface RateLimitResult {
  readonly allowed: boolean;
  readonly retryAfterSeconds: number;
}
