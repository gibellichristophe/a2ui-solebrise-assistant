/**
 * One turn of the agent: the three A2UI steps, in order.
 * 1. a2ui.ts checks the browser and prepares the turn with the Solébrise catalog.
 * 2. prompt.ts writes the system prompt: our rules, the company data, the catalog.
 * 3. a2ui.ts reads the model's whole answer and checks it against the catalog.
 * When the UI is invalid, the model is asked once to rewrite its answer; after that,
 * the text alone is returned.
 */
import type { A2uiRequestProcessor } from '@a2ui/agent';
import type { AgentTurnResult, AnswerReading, CompleteFn, LlmMessage, TurnInput } from '@/types';
import { createTurnProcessor, readAnswer } from './a2ui';
import { buildRepairPrompt, buildSystemPrompt } from './prompt';

export async function runAgentTurn(input: TurnInput, complete: CompleteFn): Promise<AgentTurnResult> {
  // 1. Handshake and A2UI processor for this turn.
  const processor = createTurnProcessor(input.metadata);

  // 2. System prompt, then the conversation: the model writes its whole answer.
  const messages: readonly LlmMessage[] = [
    { role: 'system', content: buildSystemPrompt(processor.promptSnippet, undefined, input.mode) },
    ...input.history,
  ];
  const answer = await complete(messages);

  // 3. The whole answer is read and checked against the catalog.
  const reading = readAnswer(processor, answer);
  if (reading.ok) return { parts: reading.parts };
  return repairOnce({ processor, messages, answer, failed: reading, complete });
}

interface RepairInput {
  readonly processor: A2uiRequestProcessor;
  readonly messages: readonly LlmMessage[];
  readonly answer: string;
  readonly failed: Extract<AnswerReading, { ok: false }>;
  readonly complete: CompleteFn;
}

/** The UI was invalid: the model gets the error and rewrites its answer, once. */
async function repairOnce({ processor, messages, answer, failed, complete }: RepairInput): Promise<AgentTurnResult> {
  let repairAnswer: string;
  try {
    repairAnswer = await complete([
      ...messages,
      { role: 'assistant', content: answer },
      { role: 'user', content: buildRepairPrompt(failed.error) },
    ]);
  } catch (error) {
    // The client left: nobody will read the answer.
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    // Quota or timeout on the repair call: keep the text of the first answer.
    console.warn('[agent] repair call failed', error);
    return { parts: failed.textParts, uiError: failed.error };
  }

  const repaired = readAnswer(processor, repairAnswer);
  if (repaired.ok) return { parts: repaired.parts };
  const textParts = repaired.textParts.length > 0 ? repaired.textParts : failed.textParts;
  return { parts: textParts, uiError: repaired.error };
}
