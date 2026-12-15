import { describe, expect, it, vi } from 'vitest';
import { createOpenRouterComplete, OPENROUTER_URL, OpenRouterError } from './openrouter';

const messages = [{ role: 'user' as const, content: 'Bonjour' }];

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

function answer(content: string | null) {
  return jsonResponse({ choices: [{ message: { content } }] });
}

function sentBody(fetchImpl: ReturnType<typeof vi.fn>, call = 0) {
  return JSON.parse((fetchImpl.mock.calls[call] as unknown as [string, RequestInit])[1].body as string);
}

describe('createOpenRouterComplete', () => {
  it('posts the messages with the key and returns the whole answer', async () => {
    const fetchImpl = vi.fn(async () => answer('Salut'));
    const complete = createOpenRouterComplete({ apiKey: 'test-key', model: 'a/b', fetchImpl });

    await expect(complete(messages)).resolves.toBe('Salut');

    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(OPENROUTER_URL);
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer test-key');
    expect(sentBody(fetchImpl)).toMatchObject({ model: 'a/b', messages });
    expect(sentBody(fetchImpl)).not.toHaveProperty('stream');
  });

  it('stops the request when the caller aborts it', async () => {
    const fetchImpl = vi.fn(async () => answer('ok'));
    const controller = new AbortController();
    await createOpenRouterComplete({ apiKey: 'k', model: 'a/b', fetchImpl, signal: controller.signal })(messages);

    const { signal } = (fetchImpl.mock.calls[0] as unknown as [string, RequestInit])[1];
    expect(signal?.aborted).toBe(false);
    controller.abort();
    expect(signal?.aborted).toBe(true);
  });

  it('sends the fallback chain as `models`', async () => {
    const fetchImpl = vi.fn(async () => answer('ok'));
    await createOpenRouterComplete({ apiKey: 'k', model: 'a/one:free', fallbackModels: ['openrouter/free'], fetchImpl })(messages);

    expect(sentBody(fetchImpl).models).toEqual(['a/one:free', 'openrouter/free']);
    expect(sentBody(fetchImpl).model).toBeUndefined();
  });

  it('asks for the configured reasoning effort, and for none when unset', async () => {
    const fetchImpl = vi.fn(async () => answer('ok'));
    await createOpenRouterComplete({ apiKey: 'k', model: 'a/b', reasoningEffort: 'low', fetchImpl })(messages);
    await createOpenRouterComplete({ apiKey: 'k', model: 'a/b', fetchImpl })(messages);

    expect(sentBody(fetchImpl, 0).reasoning).toEqual({ effort: 'low' });
    expect(sentBody(fetchImpl, 1)).not.toHaveProperty('reasoning');
  });

  it('turns a 429 into a readable quota error', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const fetchImpl = vi.fn(async () => jsonResponse({ error: { message: 'rate limited' } }, 429));
    const complete = createOpenRouterComplete({ apiKey: 'k', model: 'a/b', fetchImpl });

    await expect(complete(messages)).rejects.toMatchObject({ name: 'OpenRouterError', status: 429 });
  });

  it('logs the model and says so when it spent its whole budget before answering', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const fetchImpl = vi.fn(async () =>
      jsonResponse({ model: 'x/thinker:free', choices: [{ finish_reason: 'length', message: { content: null } }] }),
    );
    const complete = createOpenRouterComplete({ apiKey: 'k', model: 'a/b', fetchImpl });

    await expect(complete(messages)).rejects.toMatchObject({ status: 502, message: expect.stringContaining('réfléchi') });
    expect(log).toHaveBeenCalledWith('[openrouter] empty answer', { model: 'x/thinker:free', finishReason: 'length' });
  });

  it('rejects an empty answer', async () => {
    const fetchImpl = vi.fn(async () => answer(null));
    const complete = createOpenRouterComplete({ apiKey: 'k', model: 'a/b', fetchImpl });

    await expect(complete(messages)).rejects.toBeInstanceOf(OpenRouterError);
  });
});
