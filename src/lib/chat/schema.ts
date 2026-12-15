/**
 * Contract of POST /api/chat, shared by the route and the client.
 */
import { z } from 'zod';
import type { AgentMode } from '@/types';

export const MAX_HISTORY = 6;
export const MAX_MESSAGE_LENGTH = 1000;

const AGENT_MODES = ['chat', 'page'] as const satisfies readonly AgentMode[];

export const ChatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH),
      }),
    )
    .min(1)
    .max(20)
    .refine(messages => messages[messages.length - 1].role === 'user', 'Le dernier message doit venir de l’utilisateur.')
    .transform(messages => messages.slice(-MAX_HISTORY)),
  metadata: z.object({ a2uiRendererCapabilities: z.record(z.unknown()) }),
  /** chat: an answer in the conversation. page: a whole page of the site built for the request. */
  mode: z.enum(AGENT_MODES).optional(),
});

/** Checks the answer's shape in the browser; the A2UI messages are checked again by the renderer. */
export const ChatResponseDataSchema = z.object({
  parts: z.array(
    z.discriminatedUnion('type', [
      z.object({ type: z.literal('text'), text: z.string() }),
      z.object({ type: z.literal('a2ui'), messages: z.array(z.record(z.unknown())) }),
    ]),
  ),
  uiError: z.string().optional(),
});

