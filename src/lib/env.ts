/**
 * Server-side configuration, read from environment variables and validated.
 * Never import this file from a client component: the API key must stay on the server.
 */
import 'server-only';
import { z } from 'zod';
import type { ServerConfig } from '@/types';

const DEFAULT_MODEL = 'google/gemma-4-31b-it:free';

const modelId = z.string().trim().regex(/^[\w.~-]+\/[\w.:~-]+$/, 'identifiant de modèle invalide');

const EnvSchema = z.object({
  OPENROUTER_API_KEY: z.string().trim().min(1, 'OPENROUTER_API_KEY manquante (voir .env.example)'),
  OPENROUTER_MODEL: modelId.default(DEFAULT_MODEL),
  OPENROUTER_FALLBACK_MODELS: z
    .string()
    .optional()
    .transform(value => (value ?? '').split(',').map(item => item.trim()).filter(Boolean))
    .pipe(z.array(modelId).max(3)),
  OPENROUTER_REASONING_EFFORT: z.enum(['low', 'medium', 'high']).optional(),
});

export class ConfigError extends Error {
  override readonly name = 'ConfigError';
}

export function readServerConfig(env: Record<string, string | undefined> = process.env): ServerConfig {
  const parsed = EnvSchema.safeParse({
    OPENROUTER_API_KEY: env.OPENROUTER_API_KEY,
    OPENROUTER_MODEL: env.OPENROUTER_MODEL || undefined,
    OPENROUTER_FALLBACK_MODELS: env.OPENROUTER_FALLBACK_MODELS,
    OPENROUTER_REASONING_EFFORT: env.OPENROUTER_REASONING_EFFORT?.trim() || undefined,
  });
  if (!parsed.success) {
    const details = parsed.error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`).join('; ');
    throw new ConfigError(`Configuration serveur invalide : ${details}`);
  }
  return {
    apiKey: parsed.data.OPENROUTER_API_KEY,
    model: parsed.data.OPENROUTER_MODEL,
    fallbackModels: parsed.data.OPENROUTER_FALLBACK_MODELS,
    ...(parsed.data.OPENROUTER_REASONING_EFFORT ? { reasoningEffort: parsed.data.OPENROUTER_REASONING_EFFORT } : {}),
  };
}
