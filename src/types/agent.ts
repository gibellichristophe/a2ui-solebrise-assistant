/**
 * The agent: the modes, the conversation, the messages sent to the model,
 * the parts of an answer, and one turn.
 */
import type { AgentToRendererMessage } from '@a2ui/agent';

/** chat: short answers on /chat. page: a whole page of the site on /demande. */
export type AgentMode = 'chat' | 'page';

export type ChatRole = 'user' | 'assistant';

/** One message of the conversation, as the browser sends it. */
export interface ChatTurn {
  readonly role: ChatRole;
  readonly content: string;
}

/** One message sent to the model: the system prompt, then the conversation. */
export interface LlmMessage {
  readonly role: 'system' | ChatRole;
  readonly content: string;
}

/** What one turn needs: the conversation, the browser's A2UI capabilities and the mode. */
export interface TurnInput {
  readonly history: readonly ChatTurn[];
  readonly metadata: unknown;
  readonly mode?: AgentMode;
}

/** One part of an answer: text, or A2UI messages checked against the catalog. */
export type AgentPart =
  | { readonly type: 'text'; readonly text: string }
  | { readonly type: 'a2ui'; readonly messages: readonly AgentToRendererMessage[] };

/** Calls the model and returns its whole answer. */
export type CompleteFn = (messages: readonly LlmMessage[]) => Promise<string>;

/** What one turn returns. */
export interface AgentTurnResult {
  readonly parts: readonly AgentPart[];
  /** Set when the UI stayed invalid after the repair attempt. */
  readonly uiError?: string;
}

/** The model's answer once read: its parts, or the error and the text read before it. */
export type AnswerReading =
  | { readonly ok: true; readonly parts: AgentPart[] }
  | { readonly ok: false; readonly error: string; readonly textParts: AgentPart[] };
