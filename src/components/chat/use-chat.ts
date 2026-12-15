'use client';
import { useCallback, useMemo, useRef, useState } from 'react';
import { MessageProcessor } from '@a2ui/web_core';
import { ChatResponseDataSchema, MAX_HISTORY, MAX_MESSAGE_LENGTH } from '@/lib/chat/schema';
import { createReactCatalog } from '@/components/a2ui';
import type { ApiResponse, AssistantItem, ChatItem, ChatResponseData, ChatTurn } from '@/types';

const UI_ONLY_PLACEHOLDER = '(réponse affichée sous forme d’interface)';

/**
 * The renderer capabilities sent to the agent, generated from the client catalog.
 * @a2ui/web_core 0.18 keys them "v1.0" while @a2ui/agent 0.4 reads the wire form "1.0"
 * (its changelog: versions without the "v" prefix), so the keys are normalized here.
 */
export function createRendererCapabilities(): Record<string, unknown> {
  const capabilities = new MessageProcessor([createReactCatalog()]).getRendererCapabilities({ versions: ['v1.0'] });
  return Object.fromEntries(Object.entries(capabilities).map(([version, value]) => [version.replace(/^v/, ''), value]));
}

/** The last turns of the conversation, starting with a user turn (some providers require it). */
export function toHistory(items: readonly ChatItem[]): ChatTurn[] {
  const turns = items.flatMap((item): ChatTurn[] => {
    if (item.kind === 'user') return [{ role: 'user', content: item.text }];
    if (item.kind !== 'assistant') return [];
    const text = item.parts.flatMap(part => (part.type === 'text' ? [part.text] : [])).join('\n').trim();
    return [{ role: 'assistant', content: (text || UI_ONLY_PLACEHOLDER).slice(0, MAX_MESSAGE_LENGTH) }];
  });
  const window = turns.slice(-MAX_HISTORY);
  const firstUser = window.findIndex(turn => turn.role === 'user');
  return firstUser < 0 ? [] : window.slice(firstUser);
}

/** Posts the question and returns the whole answer, once the server has built it. */
export async function requestAnswer(body: unknown, signal?: AbortSignal): Promise<ChatResponseData> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
  const payload = (await response.json().catch(() => null)) as ApiResponse<unknown> | null;
  if (!payload?.success) throw new Error(payload?.error ?? 'Le serveur ne répond pas.');
  const data = ChatResponseDataSchema.safeParse(payload.data);
  if (!data.success) throw new Error('Réponse du serveur illisible.');
  // Only the shape is checked here: the renderer checks each A2UI message again.
  return data.data as ChatResponseData;
}

export function useChat() {
  const [items, setItems] = useState<readonly ChatItem[]>([]);
  const [pending, setPending] = useState(false);
  // Refs, not state, so two sends in the same tick (double click, Enter + click) see each other.
  const pendingRef = useRef(false);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const capabilities = useMemo(createRendererCapabilities, []);

  /** Returns false when the message was not sent (empty, or an answer is pending). */
  const send = useCallback(
    (rawText: string): boolean => {
      const text = rawText.trim().slice(0, MAX_MESSAGE_LENGTH);
      if (!text || pendingRef.current) return false;
      pendingRef.current = true;

      const userItem: ChatItem = { id: crypto.randomUUID(), kind: 'user', text };
      const nextItems = [...itemsRef.current, userItem];
      itemsRef.current = nextItems;
      setItems(nextItems);
      setPending(true);

      const body = { messages: toHistory(nextItems), metadata: { a2uiRendererCapabilities: capabilities } };
      requestAnswer(body)
        .then(data => {
          const answer: AssistantItem = { id: crypto.randomUUID(), kind: 'assistant', parts: data.parts, uiError: data.uiError };
          setItems(current => [...current, answer]);
        })
        .catch(error => {
          const message = error instanceof Error ? error.message : 'Erreur inconnue.';
          setItems(current => [...current, { id: crypto.randomUUID(), kind: 'error', text: message }]);
        })
        .finally(() => {
          pendingRef.current = false;
          setPending(false);
        });
      return true;
    },
    [capabilities],
  );

  return { items, pending, send };
}
