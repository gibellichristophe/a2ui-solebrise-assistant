import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CATALOG_ID } from '@/lib/catalog/apis';

vi.mock('server-only', () => ({}));

const { POST } = await import('./route');

const metadata = { a2uiRendererCapabilities: { '1.0': { supportedCatalogIds: [CATALOG_ID] } } };
const MODEL_ANSWER = `Solébrise compte environ 6 200 collaborateurs (2025).
<a2ui>
surface("answer")
root = Column([KeyFigure("≈ 6 200", "Collaborateurs (2025)")])
</a2ui>`;
const INVALID_ANSWER = 'Réponse.\n<a2ui>\nsurface("answer")\nroot = Carousel([])\n</a2ui>';

/** What OpenRouter answers: the whole text of the model at once. */
function modelAnswer(content: string) {
  return Response.json({ choices: [{ message: { content } }] });
}

let ip = 0;
function post(body: unknown) {
  ip += 1; // a new client per request, so the rate limiter never interferes
  return POST(
    new Request('http://localhost/api/chat', {
      method: 'POST',
      headers: { 'x-forwarded-for': `10.0.0.${ip}` },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );
}

const question = (content: string) => ({ messages: [{ role: 'user', content }], metadata });

describe('POST /api/chat', () => {
  beforeEach(() => {
    vi.stubEnv('OPENROUTER_API_KEY', 'test-key');
    vi.stubEnv('OPENROUTER_MODEL', 'google/gemma-4-31b-it:free');
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('returns the text and the validated A2UI messages in JSON', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => modelAnswer(MODEL_ANSWER)));

    const response = await post(question('Combien de salariés ?'));
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload.success).toBe(true);
    expect(payload.data.parts.map((part: { type: string }) => part.type)).toEqual(['text', 'a2ui']);
    expect(payload.data.uiError).toBeUndefined();
  });

  it('uses the page prompt when the page mode is asked', async () => {
    const fetchMock = vi.fn(async () => modelAnswer(MODEL_ANSWER));
    vi.stubGlobal('fetch', fetchMock);

    await post({ ...question('Panneaux solaires'), mode: 'page' });

    const sent = JSON.parse((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(sent.messages[0].content).toContain('surface("page")');
  });

  it('keeps the text and hides the validation detail when the UI stays invalid', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const fetchMock = vi.fn(async () => modelAnswer(INVALID_ANSWER));
    vi.stubGlobal('fetch', fetchMock);

    const payload = await (await post(question('Bonjour'))).json();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(payload.data).toEqual({ parts: [{ type: 'text', text: 'Réponse.' }], uiError: 'invalid_ui' });
  });

  it('rejects an invalid body with 400', async () => {
    const response = await post('{not json');
    expect(response.status).toBe(400);
    expect((await response.json()).success).toBe(false);
  });

  it('rejects a client that cannot render the Solébrise catalog with 400', async () => {
    const other = { a2uiRendererCapabilities: { '1.0': { supportedCatalogIds: ['https://example.com/other.json'] } } };
    const response = await post({ messages: [{ role: 'user', content: 'Bonjour' }], metadata: other });

    expect(response.status).toBe(400);
    expect((await response.json()).error).toContain('Solébrise');
  });

  it('explains a missing API key without leaking details', async () => {
    vi.stubEnv('OPENROUTER_API_KEY', '');
    const response = await post(question('Bonjour'));
    const payload = await response.json();

    expect(response.status).toBe(500);
    expect(payload.error).toContain('OPENROUTER_API_KEY');
  });

  it('maps the OpenRouter quota error to 429', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('rate limited', { status: 429 })));
    const response = await post(question('Bonjour'));

    expect(response.status).toBe(429);
    expect((await response.json()).success).toBe(false);
  });

  it('explains a model that takes too long with 504', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new DOMException('The operation timed out.', 'TimeoutError'))));
    const response = await post(question('Bonjour'));

    expect(response.status).toBe(504);
    expect((await response.json()).error).toContain('trop de temps');
  });

  it('does not mistake a client that left for a model timeout', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new DOMException('This operation was aborted', 'AbortError'))));
    const response = await post(question('Bonjour'));

    expect(response.status).toBe(499);
  });

  it('limits repeated requests from the same client', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => modelAnswer('ok')));
    const request = () =>
      POST(
        new Request('http://localhost/api/chat', {
          method: 'POST',
          headers: { 'x-forwarded-for': '192.168.1.1' },
          body: JSON.stringify(question('Bonjour')),
        }),
      );

    const statuses = [];
    for (let index = 0; index < 9; index += 1) statuses.push((await request()).status);
    expect(statuses.at(-1)).toBe(429);
  });
});
