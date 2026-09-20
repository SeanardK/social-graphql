import { unwrapResolverError } from '@apollo/server/errors';
import type { GraphQLFormattedError } from 'graphql';
import type { Logger } from 'pino';

const requestCodes = new Set([
  'GRAPHQL_PARSE_FAILED',
  'GRAPHQL_VALIDATION_FAILED',
  'BAD_USER_INPUT',
  'BAD_REQUEST',
  'OPERATION_RESOLUTION_FAILURE',
]);

export function createFormatError(logger: Logger) {
  return (formatted: GraphQLFormattedError, error: unknown): GraphQLFormattedError => {
    const code = String(formatted.extensions?.code ?? '');
    if (code.startsWith('ERR_')) return formatted;
    if (requestCodes.has(code)) {
      return { message: formatted.message, extensions: { code: 'ERR_BAD_REQUEST' } };
    }
    logger.error({ err: unwrapResolverError(error) }, 'resolver failed');
    return { message: 'Something went wrong.', path: formatted.path, extensions: { code: 'ERR_INTERNAL' } };
  };
}
