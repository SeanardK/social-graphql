import { appError } from '../graphql/errors.js';

export interface RateLimiter {
  consume: (key: string) => void;
}

export function createRateLimiter(limit: number, windowMs = 60_000, now: () => number = Date.now): RateLimiter {
  const windows = new Map<string, { count: number; resetsAt: number }>();

  return {
    consume(key) {
      const time = now();
      if (windows.size > 10_000) {
        for (const [stale, window] of windows) if (window.resetsAt <= time) windows.delete(stale);
      }
      const window = windows.get(key);
      if (!window || window.resetsAt <= time) {
        windows.set(key, { count: 1, resetsAt: time + windowMs });
        return;
      }
      window.count += 1;
      if (window.count > limit) throw appError('ERR_RATE_LIMITED', 'Too many requests. Try again in a minute.');
    },
  };
}
