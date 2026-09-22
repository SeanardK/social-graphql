import type { RequestContext } from '../../shared/graphql/context.js';
import { requireViewer } from '../../shared/graphql/guard.js';
import type { PostDocument } from '../posts/model.js';
import { setLike } from './likes.js';

export const socialTypeDefs = `#graphql
  extend type Post {
    likeCount: Int!
    likedByMe: Boolean!
  }

  extend type Mutation {
    like(postId: ID!): Post!
    unlike(postId: ID!): Post!
  }
`;

export const socialResolvers = {
  Post: {
    likeCount: (post: PostDocument) => post.likes.length,
    likedByMe: (post: PostDocument, _: unknown, context: RequestContext) =>
      post.likes.some((id) => context.viewerId?.equals(id)),
  },
  Mutation: {
    like: (_: unknown, { postId }: { postId: string }, context: RequestContext) =>
      setLike(context.db, requireViewer(context), postId, true),
    unlike: (_: unknown, { postId }: { postId: string }, context: RequestContext) =>
      setLike(context.db, requireViewer(context), postId, false),
  },
};
