import { describe, expect, it } from 'vitest';
import { createRateLimiter } from './rate-limit';

describe('createRateLimiter', () => {
  it('allows up to the limit, then blocks until the window ends', () => {
    let time = 0;
    const check = createRateLimiter({ limit: 2, windowMs: 60_000, now: () => time });

    expect(check('ip').allowed).toBe(true);
    expect(check('ip').allowed).toBe(true);
    expect(check('ip')).toEqual({ allowed: false, retryAfterSeconds: 60 });

    time = 60_000;
    expect(check('ip').allowed).toBe(true);
  });

  it('counts each client separately', () => {
    const check = createRateLimiter({ limit: 1, windowMs: 1000, now: () => 0 });
    expect(check('a').allowed).toBe(true);
    expect(check('b').allowed).toBe(true);
    expect(check('a').allowed).toBe(false);
  });
});
