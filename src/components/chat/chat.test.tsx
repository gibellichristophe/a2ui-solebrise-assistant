// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Chat } from './Chat';
import type { ChatItem } from '@/types';
import { toHistory } from './use-chat';

function answerResponse(data: unknown) {
  return Response.json({ success: true, data });
}

function sentBody(fetchMock: ReturnType<typeof vi.fn>, call = 0) {
  return JSON.parse((fetchMock.mock.calls[call] as unknown as [string, RequestInit])[1].body as string);
}

// AssistantSurface is loaded with next/dynamic (browser only); it has its own tests.
vi.mock('next/dynamic', () => ({ default: () => () => null }));

// jsdom does not implement scrolling.
Element.prototype.scrollIntoView = vi.fn();

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('toHistory', () => {
  it('keeps user text and the text of the answers', () => {
    const items: ChatItem[] = [
      { id: '1', kind: 'user', text: 'Bonjour' },
      { id: '2', kind: 'assistant', parts: [{ type: 'text', text: 'Salut' }, { type: 'a2ui', messages: [] }] },
      { id: '3', kind: 'error', text: 'Erreur' },
      { id: '4', kind: 'assistant', parts: [{ type: 'a2ui', messages: [] }] },
    ];
    expect(toHistory(items)).toEqual([
      { role: 'user', content: 'Bonjour' },
      { role: 'assistant', content: 'Salut' },
      { role: 'assistant', content: '(réponse affichée sous forme d’interface)' },
    ]);
  });

  it('sends a whitespace-only answer as the UI placeholder', () => {
    const items: ChatItem[] = [
      { id: '1', kind: 'user', text: 'Bonjour' },
      { id: '2', kind: 'assistant', parts: [{ type: 'text', text: '\n ' }, { type: 'a2ui', messages: [] }] },
      { id: '3', kind: 'user', text: 'Merci' },
    ];
    expect(toHistory(items)[1]).toEqual({ role: 'assistant', content: '(réponse affichée sous forme d’interface)' });
  });

  it('sends at most the last turns, starting with a user turn', () => {
    const items: ChatItem[] = Array.from({ length: 30 }, (_, index) =>
      index % 2 === 0
        ? { id: String(index), kind: 'user' as const, text: `q${index}` }
        : { id: String(index), kind: 'assistant' as const, parts: [{ type: 'text' as const, text: `a${index}` }] },
    );
    const history = toHistory([...items, { id: 'last', kind: 'user', text: 'dernière' }]);
    expect(history.length).toBeLessThanOrEqual(6);
    expect(history[0].role).toBe('user');
    expect(history.at(-1)).toEqual({ role: 'user', content: 'dernière' });
  });
});

describe('Chat', () => {
  async function ask(question: string) {
    fireEvent.change(screen.getByLabelText('Votre question'), { target: { value: question } });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Envoyer' }));
    });
  }

  it('sends the question with the A2UI capabilities and shows the answer', async () => {
    const fetchMock = vi.fn(async () => answerResponse({ parts: [{ type: 'text', text: 'Solébrise est un groupe énergétique.' }] }));
    vi.stubGlobal('fetch', fetchMock);
    render(<Chat />);

    await ask('Qui est Solébrise ?');

    expect(screen.getByText('Qui est Solébrise ?')).toBeTruthy();
    expect(await screen.findByText('Solébrise est un groupe énergétique.')).toBeTruthy();
    const body = sentBody(fetchMock);
    expect(body.messages).toEqual([{ role: 'user', content: 'Qui est Solébrise ?' }]);
    expect(Object.keys(body.metadata.a2uiRendererCapabilities)).toEqual(['1.0']);
  });

  it('says so when the layout of an answer could not be shown', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => answerResponse({ parts: [{ type: 'text', text: 'Réponse.' }], uiError: 'invalid_ui' })));
    render(<Chat />);

    await ask('Bonjour');

    expect(await screen.findByText('Mise en forme indisponible pour cette réponse.')).toBeTruthy();
  });

  it('shows the server error message', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ success: false, error: 'Quota atteint.' }, { status: 429 })));
    render(<Chat />);

    await ask('Bonjour');

    expect(screen.getByRole('alert').textContent).toContain('Quota atteint.');
  });

  it('refuses an answer it cannot read', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => answerResponse({ parts: 'pas une liste' })));
    render(<Chat />);

    await ask('Bonjour');

    expect(screen.getByRole('alert').textContent).toContain('illisible');
  });

  it('sends once on a double submit and keeps the draft while pending', async () => {
    let resolve: (value: Response) => void = () => {};
    const fetchMock = vi.fn(() => new Promise<Response>(r => (resolve = r)));
    vi.stubGlobal('fetch', fetchMock);
    render(<Chat />);

    await ask('Première');
    fireEvent.change(screen.getByLabelText('Votre question'), { target: { value: 'Seconde' } });
    fireEvent.submit(screen.getByLabelText('Votre question').closest('form')!);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect((screen.getByLabelText('Votre question') as HTMLInputElement).value).toBe('Seconde');
    await act(async () => resolve(answerResponse({ parts: [] })));
  });

  it('does not send an empty question', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    render(<Chat />);

    expect((screen.getByRole('button', { name: 'Envoyer' }) as HTMLButtonElement).disabled).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
