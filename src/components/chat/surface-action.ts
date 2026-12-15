import type { SurfaceAction } from '@/types';

/** The question an action asks: its user message, else its `question` context, else its name. */
export function actionToQuestion(action: SurfaceAction): string {
  const question = action.context.question;
  return action.userMessage ?? (typeof question === 'string' ? question : action.name);
}
