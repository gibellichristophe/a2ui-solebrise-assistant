// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Activity, StrictMode, type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AgentToRendererMessage } from '@a2ui/agent';
import { createTurnProcessor } from '@/lib/agent/a2ui';
import { createRendererCapabilities } from '@/components/chat/use-chat';
import { GeneratedPage } from './GeneratedPage';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('next/link', () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => <a href={href}>{children}</a>,
}));
// In the app the surface is loaded in the browser only; here it is rendered directly.
vi.mock('next/dynamic', async () => {
  const surface = await import('@/components/chat/AssistantSurface');
  return { default: () => surface.AssistantSurface };
});

const PAGE_ANSWER = `<a2ui>
surface("page")
root = Column([hero, more])
hero = HeroBanner("Votre projet solaire", "Produisez votre électricité.")
more = Button("Et les batteries ?", Event("ask", {question: "Batteries domestiques"}, userMessage="Batteries domestiques"))
</a2ui>`;

function pageMessages(answer: string): AgentToRendererMessage[] {
  const processor = createTurnProcessor({ a2uiRendererCapabilities: createRendererCapabilities() });
  return processor.parseResponse(answer).flatMap(part => (part.type === 'a2ui' ? part.a2ui : []));
}

function answerResponse(data: unknown) {
  return Response.json({ success: true, data });
}

function pageResponse() {
  return answerResponse({ parts: [{ type: 'a2ui', messages: pageMessages(PAGE_ANSWER) }] });
}

function stubFetch(response: () => Response) {
  const fetchMock = vi.fn(async () => response());
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  push.mockReset();
});

describe('GeneratedPage', () => {
  it('shows the request while the page is being built', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
    render(<GeneratedPage question="Panneaux solaires" />);

    expect(screen.getByRole('heading', { level: 1, name: 'Panneaux solaires' })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain('Construction de votre page');
  });

  it('asks for the page once, even in Strict Mode, then renders it', async () => {
    const fetchMock = stubFetch(pageResponse);
    render(
      <StrictMode>
        <GeneratedPage question="Panneaux solaires" />
      </StrictMode>,
    );

    expect(await screen.findByRole('heading', { level: 1, name: 'Votre projet solaire' })).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const body = JSON.parse((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(body).toMatchObject({ messages: [{ role: 'user', content: 'Panneaux solaires' }], mode: 'page' });
    expect(screen.queryByRole('heading', { name: 'Panneaux solaires' })).toBeNull();
    expect(screen.getByRole('status').textContent).toBe('Votre page est prête.');
  });

  it('opens a new page for a related request', async () => {
    stubFetch(pageResponse);
    render(<GeneratedPage question="Panneaux solaires" />);

    const button = await screen.findByRole('button', { name: 'Et les batteries ?' });
    await act(async () => {
      fireEvent.click(button);
    });
    expect(push).toHaveBeenCalledWith('/demande?q=Batteries%20domestiques');
  });

  it('shows the text of an answer without UI', async () => {
    stubFetch(() => answerResponse({ parts: [{ type: 'text', text: 'Je réponds aux questions sur Solébrise.' }] }));
    render(<GeneratedPage question="Météo demain" />);

    expect(await screen.findByText('Je réponds aux questions sur Solébrise.')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1, name: 'Météo demain' })).toBeTruthy();
  });

  it('explains a failure and links back to the home page', async () => {
    stubFetch(() => Response.json({ success: false, error: 'Trop de questions d’affilée.' }, { status: 429 }));
    render(<GeneratedPage question="Panneaux solaires" />);

    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('Trop de questions'));
    expect(screen.getByRole('link', { name: 'Nouvelle demande' }).getAttribute('href')).toBe('/');
  });

  it('says so when no part of the page could be shown', async () => {
    stubFetch(() => answerResponse({ parts: [], uiError: 'invalid_ui' }));
    render(<GeneratedPage question="Panneaux solaires" />);

    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('n’a pas pu être construite'));
  });

  async function hideThenShow(fetchMock: ReturnType<typeof vi.fn>, ready: () => Promise<unknown>) {
    const page = (mode: 'visible' | 'hidden') => (
      <Activity mode={mode}>
        <GeneratedPage question="Panneaux solaires" />
      </Activity>
    );
    const { rerender } = render(page('visible'));
    await ready();
    rerender(page('hidden'));
    // The cleanup aborts on the next tick, once Strict Mode could have mounted again.
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 10));
    });
    rerender(page('visible'));
    await act(async () => {});
    return fetchMock;
  }

  it('asks again when a page hidden while it was being built is shown again', async () => {
    // The first answer never comes: the page is still being built when it is hidden.
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(() => new Promise<Response>(() => {}))
      .mockImplementation(async () => pageResponse());
    vi.stubGlobal('fetch', fetchMock);

    await hideThenShow(fetchMock, async () => waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1)));

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(await screen.findByRole('heading', { level: 1, name: 'Votre projet solaire' })).toBeTruthy();
  });

  it('keeps a finished page when it is hidden and shown again', async () => {
    const fetchMock = stubFetch(pageResponse);

    await hideThenShow(fetchMock, () => waitFor(() => expect(screen.getByRole('status').textContent).toBe('Votre page est prête.')));

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
