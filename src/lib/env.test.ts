import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const { ConfigError, readServerConfig } = await import('./env');

describe('readServerConfig', () => {
  it('requires the API key', () => {
    expect(() => readServerConfig({})).toThrow(ConfigError);
  });

  it('uses the default free model and parses the fallbacks', () => {
    const config = readServerConfig({ OPENROUTER_API_KEY: 'k', OPENROUTER_FALLBACK_MODELS: ' openrouter/free , ' });
    expect(config).toEqual({ apiKey: 'k', model: 'google/gemma-4-31b-it:free', fallbackModels: ['openrouter/free'] });
  });

  it('reads an optional reasoning effort and rejects an unknown one', () => {
    expect(readServerConfig({ OPENROUTER_API_KEY: 'k', OPENROUTER_REASONING_EFFORT: 'low' }).reasoningEffort).toBe('low');
    expect(readServerConfig({ OPENROUTER_API_KEY: 'k' })).not.toHaveProperty('reasoningEffort');
    expect(() => readServerConfig({ OPENROUTER_API_KEY: 'k', OPENROUTER_REASONING_EFFORT: 'max' })).toThrow(ConfigError);
  });

  it('rejects a malformed model id', () => {
    expect(() => readServerConfig({ OPENROUTER_API_KEY: 'k', OPENROUTER_MODEL: 'not a model' })).toThrow(ConfigError);
  });
});
