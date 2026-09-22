import type { RequestContext } from '../../shared/graphql/context.js';
import { requireViewer } from '../../shared/graphql/guard.js';
import type { PageArgs } from '../../shared/graphql/page.js';
import { removeCommentsOf } from '../social/comments.js';
import type { UserDocument } from '../users/model.js';
import type { PostDocument } from './model.js';
import { createPost, deletePost, findPost, postsByAuthor } from './service.js';

export const postTypeDefs = `#graphql
  type Post {
    id: ID!
    body: String!
    createdAt: String!
    author: User!
  }

  type PostPage {
    items: [Post!]!
    nextCursor: String
  }

  extend type User {
    posts(cursor: String, limit: Int): PostPage!
  }

  extend type Query {
    post(id: ID!): Post!
  }

  extend type Mutation {
    createPost(body: String!): Post!
    deletePost(id: ID!): ID!
  }
`;

export const postResolvers = {
  Post: {
    id: (post: PostDocument) => post._id.toHexString(),
    createdAt: (post: PostDocument) => post.createdAt.toISOString(),
    author: (post: PostDocument, _: unknown, context: RequestContext) => context.loaders.users.byId.load(post.authorId),
  },
  User: {
    posts: (user: UserDocument, args: PageArgs, context: RequestContext) => postsByAuthor(context.db, user._id, args),
  },
  Query: {
    post: (_: unknown, { id }: { id: string }, context: RequestContext) => findPost(context.db, id),
  },
  Mutation: {
    createPost: (_: unknown, args: { body: string }, context: RequestContext) =>
      createPost(context.db, requireViewer(context), args),
    deletePost: async (_: unknown, { id }: { id: string }, context: RequestContext) => {
      const removed = await deletePost(context.db, requireViewer(context), id);
      await removeCommentsOf(context.db, removed);
      return removed.toHexString();
    },
  },
};
