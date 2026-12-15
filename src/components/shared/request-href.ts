/**
 * Every link of the site is a request: its page is built by the model at /demande?q=…
 */
import { MAX_MESSAGE_LENGTH } from '@/lib/chat/schema';

export const REQUEST_PATH = '/demande';

export function requestHref(request: string): string {
  return `${REQUEST_PATH}?q=${encodeURIComponent(request)}`;
}

/** The request read from ?q= (first value, trimmed, bounded), or undefined when there is none. */
export function readRequest(value: string | readonly string[] | undefined): string | undefined {
  const first = typeof value === 'string' ? value : value?.[0];
  const request = first?.trim().slice(0, MAX_MESSAGE_LENGTH).trim();
  return request ? request : undefined;
}
