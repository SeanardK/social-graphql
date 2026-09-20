import { GraphQLError } from 'graphql';

export type ErrorCode =
  | 'ERR_BAD_REQUEST'
  | 'ERR_UNAUTHORIZED'
  | 'ERR_FORBIDDEN'
  | 'ERR_NOT_FOUND'
  | 'ERR_CONFLICT'
  | 'ERR_VALIDATION'
  | 'ERR_RATE_LIMITED'
  | 'ERR_INTERNAL';

export function appError(code: ErrorCode, message: string, fields?: Record<string, string>): GraphQLError {
  return new GraphQLError(message, { extensions: fields ? { code, fields } : { code } });
}
