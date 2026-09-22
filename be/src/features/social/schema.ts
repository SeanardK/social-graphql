import type { RequestContext } from '../../shared/graphql/context.js';
import { requireViewer } from '../../shared/graphql/guard.js';
import type { PageArgs } from '../../shared/graphql/page.js';
import type { PostDocument } from '../posts/model.js';
import { addComment, commentsOf, type CommentDocument } from './comments.js';
import { setLike } from './likes.js';

export const socialTypeDefs = `#graphql
  type Comment {
    id: ID!
    body: String!
    createdAt: String!
    author: User!
  }

  type CommentPage {
    items: [Comment!]!
    nextCursor: String
  }

  extend type Post {
    likeCount: Int!
    likedByMe: Boolean!
    commentCount: Int!
    comments(cursor: String, limit: Int): CommentPage!
  }

  extend type Mutation {
    like(postId: ID!): Post!
    unlike(postId: ID!): Post!
    addComment(postId: ID!, body: String!): Comment!
  }
`;

export const socialResolvers = {
  Comment: {
    id: (comment: CommentDocument) => comment._id.toHexString(),
    createdAt: (comment: CommentDocument) => comment.createdAt.toISOString(),
    author: (comment: CommentDocument, _: unknown, context: RequestContext) =>
      context.loaders.users.byId.load(comment.authorId),
  },
  Post: {
    likeCount: (post: PostDocument) => post.likes.length,
    likedByMe: (post: PostDocument, _: unknown, context: RequestContext) =>
      post.likes.some((id) => context.viewerId?.equals(id)),
    commentCount: (post: PostDocument, _: unknown, context: RequestContext) =>
      context.loaders.commentCount.load(post._id),
    comments: (post: PostDocument, args: PageArgs, context: RequestContext) => commentsOf(context.db, post._id, args),
  },
  Mutation: {
    like: (_: unknown, { postId }: { postId: string }, context: RequestContext) =>
      setLike(context.db, requireViewer(context), postId, true),
    unlike: (_: unknown, { postId }: { postId: string }, context: RequestContext) =>
      setLike(context.db, requireViewer(context), postId, false),
    addComment: (_: unknown, { postId, body }: { postId: string; body: string }, context: RequestContext) =>
      addComment(context.db, requireViewer(context), postId, { body }),
  },
};
