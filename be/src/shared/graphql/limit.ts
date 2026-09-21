import { appError } from './errors.js';

export function parseLimit(limit: number | null | undefined): number {
  const value = limit ?? 10;
  if (value < 1 || value > 50) {
    throw appError('ERR_VALIDATION', 'Check the highlighted fields.', { limit: 'Use a value from 1 to 50.' });
  }
  return value;
}
