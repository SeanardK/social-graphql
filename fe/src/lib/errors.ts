import { CombinedGraphQLErrors } from '@apollo/client/errors';

export interface AppError {
  code: string;
  message: string;
  fields: Record<string, string>;
}

export function readError(error: unknown): AppError {
  const first = CombinedGraphQLErrors.is(error) ? error.errors[0] : undefined;
  if (!first) {
    return { code: 'ERR_NETWORK', message: 'Cannot reach the server. Check your connection and try again.', fields: {} };
  }
  return {
    code: String(first.extensions?.code ?? 'ERR_INTERNAL'),
    message: first.message,
    fields: (first.extensions?.fields ?? {}) as Record<string, string>,
  };
}
