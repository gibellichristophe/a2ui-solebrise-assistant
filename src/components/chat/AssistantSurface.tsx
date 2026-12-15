'use client';
/**
 * Renders the A2UI messages of one assistant answer with the Solébrise catalog.
 * Each answer gets its own MessageProcessor, so surface ids never collide across turns.
 * The answer is complete when it arrives: its messages are processed once, at mount.
 */
import { useEffect, useRef, useState } from 'react';
import { A2uiSurface } from '@a2ui/react';
import { MessageProcessor } from '@a2ui/web_core';
import type { AgentToRendererMessage } from '@a2ui/agent';
import { createReactCatalog } from '@/components/a2ui';
import type { SurfaceAction } from '@/types';

interface Props {
  readonly messages: readonly AgentToRendererMessage[];
  readonly onAction: (action: SurfaceAction) => void;
}

function createRenderer(messages: readonly AgentToRendererMessage[], onAction: (action: SurfaceAction) => void) {
  const processor = new MessageProcessor([createReactCatalog()], undefined, {
    outboundListener: message => {
      if ('action' in message && message.action) onAction(message.action as SurfaceAction);
    },
    unifiedOutbound: true,
  });
  const errors = processor.processMessagesWithErrors(messages);
  return { processor, errorCount: errors.length };
}

function surfacesOf(processor: ReturnType<typeof createRenderer>['processor']) {
  return Array.from(processor.model.surfacesMap.values());
}

export function AssistantSurface({ messages, onAction }: Props) {
  const onActionRef = useRef(onAction);
  useEffect(() => {
    onActionRef.current = onAction;
  }, [onAction]);

  const [view] = useState(() => {
    const renderer = createRenderer(messages, action => onActionRef.current(action));
    return { surfaces: surfacesOf(renderer.processor), errorCount: renderer.errorCount };
  });

  if (view.surfaces.length === 0) {
    return view.errorCount > 0 ? <p className="m3-body-medium app-caption">L’interface de cette réponse n’a pas pu s’afficher.</p> : null;
  }

  return (
    <div className="app-surface">
      {view.surfaces.map(surface => (
        <A2uiSurface key={surface.id} surface={surface} />
      ))}
    </div>
  );
}
