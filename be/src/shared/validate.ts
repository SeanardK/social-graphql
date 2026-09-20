import type { z } from 'zod';
import { appError } from './graphql/errors.js';

export function parseInput<Schema extends z.ZodType>(schema: Schema, input: unknown): z.output<Schema> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    fields[issue.path.join('.') || 'input'] ??= issue.message;
  }
  throw appError('ERR_VALIDATION', 'Check the highlighted fields.', fields);
}
