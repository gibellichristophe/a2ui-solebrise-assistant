/**
 * The site's React components: catalog helpers, navigation and appearance.
 */
import type { ReactNode } from 'react';
import type { ResolvedChildRef } from '@a2ui/web_core';

/** A child as the A2UI binder resolves it: an id, or an id with its data scope. */
export type ChildRef = string | ResolvedChildRef;
export type BuildChild = (id: string, basePath?: string) => ReactNode;

export type Appearance = 'light' | 'dark';

/** A link of the header navigation. */
export interface NavEntry {
  readonly label: string;
  /** The request whose page the link opens. */
  readonly request: string;
}
