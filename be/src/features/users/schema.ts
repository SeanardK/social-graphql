import type { RequestContext } from '../../shared/graphql/context.js';
import { requireViewer } from '../../shared/graphql/guard.js';
import { parseLimit } from '../../shared/graphql/limit.js';
import type { UserDocument } from './model.js';
import { findUser, setFollowing, suggestUsers } from './service.js';

export const userTypeDefs = `#graphql
  type User {
    id: ID!
    displayName: String!
    createdAt: String!
    followerCount: Int!
    followingCount: Int!
    isFollowing: Boolean!
    isMe: Boolean!
  }

  extend type Query {
    user(id: ID!): User!
    suggestedUsers(limit: Int): [User!]!
  }

  extend type Mutation {
    follow(userId: ID!): User!
    unfollow(userId: ID!): User!
  }
`;

async function changeFollow(context: RequestContext, userId: string, following: boolean) {
  const target = await setFollowing(context.db, requireViewer(context), userId, following);
  context.loaders.users.forgetFollows();
  return target;
}

export const userResolvers = {
  User: {
    id: (user: UserDocument) => user._id.toHexString(),
    createdAt: (user: UserDocument) => user.createdAt.toISOString(),
    followingCount: (user: UserDocument) => user.following.length,
    followerCount: (user: UserDocument, _: unknown, context: RequestContext) =>
      context.loaders.users.followerCount.load(user._id),
    isFollowing: async (user: UserDocument, _: unknown, context: RequestContext) =>
      (await context.loaders.users.viewerFollowing()).has(user._id.toHexString()),
    isMe: (user: UserDocument, _: unknown, context: RequestContext) => context.viewerId?.equals(user._id) ?? false,
  },
  Query: {
    user: (_: unknown, { id }: { id: string }, context: RequestContext) => findUser(context.db, id),
    suggestedUsers: (_: unknown, { limit }: { limit?: number | null }, context: RequestContext) =>
      suggestUsers(context.db, requireViewer(context), parseLimit(limit)),
  },
  Mutation: {
    follow: (_: unknown, { userId }: { userId: string }, context: RequestContext) =>
      changeFollow(context, userId, true),
    unfollow: (_: unknown, { userId }: { userId: string }, context: RequestContext) =>
      changeFollow(context, userId, false),
  },
};
