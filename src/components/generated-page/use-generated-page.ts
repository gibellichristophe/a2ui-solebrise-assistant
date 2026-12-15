'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createRendererCapabilities, requestAnswer } from '@/components/chat/use-chat';
import type { GeneratedPageState } from '@/types';

const INITIAL: GeneratedPageState = { status: 'loading', answer: { id: 'page', kind: 'assistant', parts: [] } };

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : 'Erreur inconnue.';
}

/**
 * Asks the model for the page of one request; the page is shown once it is fully built.
 * Mount it once per request (key={question}). Strict Mode's instant remount keeps the
 * request going; a page that was really hidden (request aborted) starts over when shown again.
 */
export function useGeneratedPage(question: string): GeneratedPageState {
  const [state, setState] = useState<GeneratedPageState>(INITIAL);
  const capabilities = useMemo(createRendererCapabilities, []);
  const requestRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(false);
  const settledRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    const previous = requestRef.current;
    if (!previous || previous.signal.aborted) {
      if (previous) setState(INITIAL);
      const controller = new AbortController();
      requestRef.current = controller;
      settledRef.current = false;
      const body = { messages: [{ role: 'user', content: question }], metadata: { a2uiRendererCapabilities: capabilities }, mode: 'page' };
      requestAnswer(body, controller.signal)
        .then(data =>
          setState({ status: 'done', answer: { id: 'page', kind: 'assistant', parts: data.parts, uiError: data.uiError } }),
        )
        .catch((error: unknown) => {
          if (!controller.signal.aborted) setState(current => ({ ...current, status: 'error', error: errorText(error) }));
        })
        .finally(() => {
          if (requestRef.current === controller) settledRef.current = true;
        });
    }
    return () => {
      mountedRef.current = false;
      // Strict Mode mounts again at once: only a real unmount stops the request (and the model).
      setTimeout(() => {
        if (!mountedRef.current && !settledRef.current) requestRef.current?.abort();
      }, 0);
    };
  }, [question, capabilities]);

  return state;
}
