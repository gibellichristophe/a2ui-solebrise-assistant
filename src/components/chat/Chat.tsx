'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import dynamic from 'next/dynamic';
import { WELCOME_MESSAGES } from '@/lib/chat/welcome-surface';
import { MAX_MESSAGE_LENGTH } from '@/lib/chat/schema';
import { AppearanceSwitch } from '@/components/shared/AppearanceSwitch';
import { Logo } from '@/components/shared/Logo';
import type { ChatItem, SurfaceAction } from '@/types';
import { actionToQuestion } from './surface-action';
import { useChat } from './use-chat';

// A2UI renders through custom elements: browser only.
const AssistantSurface = dynamic(() => import('./AssistantSurface').then(m => m.AssistantSurface), { ssr: false });

function Item({ item, onAction }: { item: ChatItem; onAction: (action: SurfaceAction) => void }) {
  if (item.kind === 'user') {
    return <p className="app-bubble m3-body-large">{item.text}</p>;
  }
  if (item.kind === 'error') {
    return (
      <div className="m3-message m3-message--danger" role="alert">
        <p>{item.text}</p>
      </div>
    );
  }
  return (
    <div className="app-answer">
      {item.parts.map((part, index) =>
        part.type === 'text' ? (
          part.text.trim() ? <p key={index} className="m3-body-large">{part.text.trim()}</p> : null
        ) : (
          <AssistantSurface key={index} messages={part.messages} onAction={onAction} />
        ),
      )}
      {item.uiError ? <p className="m3-body-small app-caption">Mise en forme indisponible pour cette réponse.</p> : null}
    </div>
  );
}

export function Chat() {
  const { items, pending, send } = useChat();
  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [items, pending]);

  const onAction = (action: SurfaceAction) => {
    send(actionToQuestion(action));
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (send(draft)) setDraft('');
  };

  return (
    <div className="app-chat">
      <header className="app-chat__header">
        <Logo />
        <h1 className="m3-title-medium">Assistant</h1>
        <AppearanceSwitch />
      </header>

      <main className="app-chat__thread">
        <section className="app-answer" aria-label="Bienvenue">
          <h2 className="m3-headline-medium">Bonjour, que voulez-vous savoir ?</h2>
          <AssistantSurface messages={WELCOME_MESSAGES} onAction={onAction} />
        </section>
        {items.map(item => (
          <Item key={item.id} item={item} onAction={onAction} />
        ))}
        {pending ? <p className="m3-body-medium app-caption" role="status">L’assistant prépare sa réponse…</p> : null}
        <div ref={endRef} />
      </main>

      <form className="app-chat__composer" data-surface="container" aria-label="Poser une question" onSubmit={onSubmit}>
        <label htmlFor="question" className="app-sr-only">Votre question</label>
        <input
          id="question"
          className="m3-text-field"
          value={draft}
          onChange={event => setDraft(event.target.value)}
          placeholder="Posez votre question sur Solébrise"
          maxLength={MAX_MESSAGE_LENGTH}
          autoComplete="off"
        />
        <button type="submit" className="m3-button" disabled={pending || !draft.trim()}>
          Envoyer
        </button>
      </form>
    </div>
  );
}
