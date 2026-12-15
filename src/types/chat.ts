/**
 * POST /api/chat, and the screens that show its answers: /chat and /demande.
 */
import type { AgentPart } from './agent';

export type ApiResponse<T> =
  | { readonly success: true; readonly data: T; readonly error?: undefined }
  | { readonly success: false; readonly data?: undefined; readonly error: string };

/** The whole answer: its text and A2UI parts, and `uiError` when the UI could not be kept. */
export interface ChatResponseData {
  readonly parts: readonly AgentPart[];
  readonly uiError?: string;
}

/** One answer of the assistant, as a screen shows it. */
export interface AssistantItem {
  readonly id: string;
  readonly kind: 'assistant';
  readonly parts: readonly AgentPart[];
  readonly uiError?: string;
}

/** One line of the /chat conversation. */
export type ChatItem =
  | { readonly id: string; readonly kind: 'user'; readonly text: string }
  | AssistantItem
  | { readonly id: string; readonly kind: 'error'; readonly text: string };

/** An action sent by a component of an A2UI surface, e.g. a follow-up Button. */
export interface SurfaceAction {
  readonly name: string;
  readonly userMessage?: string;
  readonly context: Record<string, unknown>;
}

/** The generated page on /demande: loading until the whole page has arrived. */
export type PageStatus = 'loading' | 'done' | 'error';

export interface GeneratedPageState {
  readonly status: PageStatus;
  readonly answer: AssistantItem;
  readonly error?: string;
}
