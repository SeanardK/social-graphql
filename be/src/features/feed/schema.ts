import type { RequestContext } from '../../shared/graphql/context.js';
import { requireViewer } from '../../shared/graphql/guard.js';
import type { PageArgs } from '../../shared/graphql/page.js';
import { timeline } from './service.js';

export const feedTypeDefs = `#graphql
  extend type Query {
    feed(cursor: String, limit: Int): PostPage!
  }
`;

export const feedResolvers = {
  Query: {
    feed: (_: unknown, args: PageArgs, context: RequestContext) => timeline(context.db, requireViewer(context), args),
  },
};
