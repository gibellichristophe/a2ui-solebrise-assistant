'use client';
import { useCallback, useMemo } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { AgentToRendererMessage } from '@a2ui/agent';
import { actionToQuestion } from '@/components/chat/surface-action';
import { HeroSun } from '@/components/shared/HeroSun';
import { requestHref } from '@/components/shared/request-href';
import type { PageStatus, SurfaceAction } from '@/types';
import { useGeneratedPage } from './use-generated-page';

// A2UI renders through custom elements: browser only.
const AssistantSurface = dynamic(() => import('@/components/chat/AssistantSurface').then(m => m.AssistantSurface), { ssr: false });

/** Shown while the page is being built: the request itself as the title. */
function PendingHero({ question, building }: { question: string; building: boolean }) {
  return (
    <section className="app-hero" data-scheme="signature">
      <HeroSun />
      <div className="app-hero__content">
        <p className="m3-label-large app-hero__eyebrow">Votre demande</p>
        <h1 className="m3-display-medium">{question}</h1>
        {building ? (
          <p className="m3-title-large app-hero__lead app-building" aria-hidden="true">
            Construction de votre page…
          </p>
        ) : null}
      </div>
    </section>
  );
}

function Failure({ message }: { message: string }) {
  return (
    <div className="app-page__notice">
      <div className="m3-message m3-message--danger" role="alert">
        <p>{message}</p>
      </div>
      <Link className="m3-button m3-button--tonal" href="/">
        Nouvelle demande
      </Link>
    </div>
  );
}

const STATUS_TEXT: Record<PageStatus, string> = {
  loading: 'Construction de votre page…',
  done: 'Votre page est prête.',
  error: '',
};

/** A page of the site built by the model for one request, shown once it is fully built. */
export function GeneratedPage({ question }: { question: string }) {
  const router = useRouter();
  const { status, answer, error } = useGeneratedPage(question);

  // All the A2UI messages of the page, in order.
  const messages = useMemo(
    () => answer.parts.flatMap((part): readonly AgentToRendererMessage[] => (part.type === 'a2ui' ? part.messages : [])),
    [answer.parts],
  );
  const texts = answer.parts.flatMap(part => (part.type === 'text' && part.text.trim() ? [part.text.trim()] : []));
  const hasUi = messages.length > 0;
  const empty = status === 'done' && !hasUi && texts.length === 0;

  const onAction = useCallback(
    (action: SurfaceAction) => {
      const next = actionToQuestion(action).trim();
      if (next) router.push(requestHref(next));
    },
    [router],
  );

  return (
    <div className="app-page">
      {/* Always in the page, so screen readers announce each change of its text. */}
      <p className="app-sr-only" role="status">
        {STATUS_TEXT[status]}
      </p>
      {hasUi ? (
        <AssistantSurface messages={messages} onAction={onAction} />
      ) : (
        <PendingHero question={question} building={status === 'loading'} />
      )}
      {!hasUi && texts.length > 0 ? (
        <div className="app-page__notice">
          {texts.map((text, index) => (
            <p key={index} className="m3-title-large">
              {text}
            </p>
          ))}
        </div>
      ) : null}
      {answer.uiError ? <p className="m3-body-medium app-caption">Une partie de la page n’a pas pu s’afficher.</p> : null}
      {status === 'error' && error ? <Failure message={error} /> : null}
      {empty ? <Failure message="La page n’a pas pu être construite. Reformulez votre demande ou réessayez." /> : null}
    </div>
  );
}
