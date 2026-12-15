/**
 * Helpers shared by the catalog components.
 */
import type { ReactNode } from 'react';
import type { BuildChild, ChildRef } from '@/types';

export function cx(...classes: Array<string | false | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

function childKey(ref: ChildRef): string {
  return typeof ref === 'string' ? ref : `${ref.id}@${ref.basePath}`;
}

export function renderChild(ref: ChildRef | undefined, buildChild: BuildChild): ReactNode {
  if (!ref) return null;
  return typeof ref === 'string' ? buildChild(ref) : buildChild(ref.id, ref.basePath);
}

export function renderChildren(refs: readonly ChildRef[] | undefined, buildChild: BuildChild): ReactNode[] {
  return (refs ?? []).map(ref => (
    <div key={childKey(ref)} className="app-slot">
      {renderChild(ref, buildChild)}
    </div>
  ));
}

/** Runs an A2UI action (sent to the agent) and logs a failure instead of losing it. */
export function dispatch(action: (() => Promise<void>) | undefined): void {
  action?.().catch(error => console.error('[a2ui] action failed', error));
}
