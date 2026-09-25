import { describe, expect, it } from 'vitest';
import { relativeTime } from './relative-time';

const now = new Date('2026-09-25T12:00:00Z').getTime();

describe('relativeTime', () => {
  it.each([
    ['2026-09-25T11:59:30Z', 'now'],
    ['2026-09-25T11:48:00Z', '12 min'],
    ['2026-09-25T09:00:00Z', '3 h'],
    ['2026-09-24T09:00:00Z', 'Yesterday'],
    ['2026-09-01T12:00:00Z', '1 Sept'],
    ['2025-03-02T12:00:00Z', '2 Mar 2025'],
  ])('formats %s', (iso, expected) => {
    expect(relativeTime(iso, now)).toBe(expected);
  });
});
