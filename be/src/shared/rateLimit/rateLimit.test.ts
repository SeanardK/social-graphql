import { describe, expect, it } from 'vitest';
import { createRateLimiter } from './rateLimit.js';

describe('createRateLimiter', () => {
  it('blocks past the limit and recovers after the window', () => {
    let time = 0;
    const limiter = createRateLimiter(2, 1000, () => time);
    limiter.consume('a');
    limiter.consume('a');
    expect(() => limiter.consume('a')).toThrow('Too many requests');
    expect(() => limiter.consume('b')).not.toThrow();
    time = 1000;
    expect(() => limiter.consume('a')).not.toThrow();
  });
});
