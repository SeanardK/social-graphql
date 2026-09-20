import { ping } from '../../shared/db/mongo.js';
import type { RequestContext } from '../../shared/graphql/context.js';

export const healthTypeDefs = `#graphql
  type Health {
    status: String!
  }

  type Query {
    health: Health!
  }
`;

export const healthResolvers = {
  Query: {
    health: async (_: unknown, __: unknown, context: RequestContext) => ({
      status: (await ping(context.db)) ? 'ok' : 'unavailable',
    }),
  },
};
