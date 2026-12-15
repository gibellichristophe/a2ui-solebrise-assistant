/**
 * Fixed-window, in-memory rate limiter. Enough for a local R&D app:
 * it protects the free model quota. Use a shared store in production.
 *
 * The window map is private state, updated in place (copying it on every request
 * would cost O(clients)); expired windows are purged and the map is capped.
 */
import type { RateLimitResult } from '@/types';

interface Window {
  readonly count: number;
  readonly resetAt: number;
}

const MAX_TRACKED_CLIENTS = 10_000;

export function createRateLimiter(options: { readonly limit: number; readonly windowMs: number; readonly now?: () => number }) {
  const now = options.now ?? Date.now;
  const windows = new Map<string, Window>();

  function purge(time: number): void {
    for (const [key, window] of windows) {
      if (window.resetAt <= time) windows.delete(key);
    }
    // Still full: drop the oldest entries (Map keeps insertion order).
    for (const key of windows.keys()) {
      if (windows.size < MAX_TRACKED_CLIENTS) break;
      windows.delete(key);
    }
  }

  return function check(key: string): RateLimitResult {
    const time = now();
    if (windows.size >= MAX_TRACKED_CLIENTS) purge(time);

    const current = windows.get(key);
    const window = !current || current.resetAt <= time ? { count: 0, resetAt: time + options.windowMs } : current;

    if (window.count >= options.limit) {
      return { allowed: false, retryAfterSeconds: Math.ceil((window.resetAt - time) / 1000) };
    }

    windows.set(key, { ...window, count: window.count + 1 });
    return { allowed: true, retryAfterSeconds: 0 };
  };
}
