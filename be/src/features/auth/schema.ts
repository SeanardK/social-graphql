import { signAccessToken } from '../../shared/auth/accessToken.js';
import type { RequestContext } from '../../shared/graphql/context.js';
import { appError } from '../../shared/graphql/errors.js';
import { requireViewer } from '../../shared/graphql/guard.js';
import { usersCollection, type UserDocument } from '../users/model.js';
import { clearRefreshCookie, readRefreshCookie, writeRefreshCookie } from './refreshCookie.js';
import { issueRefreshToken, revokeRefreshToken, rotateRefreshToken } from './refreshTokens.js';
import { registerUser, verifyCredentials } from './service.js';

export const authTypeDefs = `#graphql
  input RegisterInput {
    email: String!
    password: String!
    displayName: String!
  }

  input LoginInput {
    email: String!
    password: String!
  }

  type Account {
    email: String!
    user: User!
  }

  type AuthPayload {
    accessToken: String!
    account: Account!
  }

  extend type Query {
    me: Account!
  }

  type Mutation {
    register(input: RegisterInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!
    refresh: AuthPayload!
    logout: Boolean!
  }
`;

const account = (user: UserDocument) => ({ email: user.email, user });

async function startSession(context: RequestContext, user: UserDocument, refreshToken?: string) {
  context.viewerId = user._id;
  writeRefreshCookie(context, refreshToken ?? (await issueRefreshToken(context.db, user._id)));
  return {
    accessToken: await signAccessToken(user._id, context.env.JWT_SECRET),
    account: account(user),
  };
}

const address = (context: RequestContext) => context.request.ip ?? 'unknown';
const limitByAddress = (context: RequestContext) => context.limiters.auth.consume(address(context));

export const authResolvers = {
  Query: {
    me: async (_: unknown, __: unknown, context: RequestContext) => {
      const user = await usersCollection(context.db).findOne({ _id: requireViewer(context) });
      if (!user) throw appError('ERR_UNAUTHORIZED', 'Sign in to continue.');
      return account(user);
    },
  },
  Mutation: {
    register: async (_: unknown, { input }: { input: unknown }, context: RequestContext) => {
      limitByAddress(context);
      return startSession(context, await registerUser(context.db, input));
    },
    login: async (_: unknown, { input }: { input: unknown }, context: RequestContext) => {
      limitByAddress(context);
      return startSession(context, await verifyCredentials(context.db, input));
    },
    refresh: async (_: unknown, __: unknown, context: RequestContext) => {
      context.limiters.refresh.consume(address(context));
      const { userId, token } = await rotateRefreshToken(context.db, readRefreshCookie(context));
      const user = await usersCollection(context.db).findOne({ _id: userId });
      if (!user) throw appError('ERR_UNAUTHORIZED', 'Your session has ended. Sign in again.');
      return startSession(context, user, token);
    },
    logout: async (_: unknown, __: unknown, context: RequestContext) => {
      await revokeRefreshToken(context.db, readRefreshCookie(context));
      clearRefreshCookie(context);
      return true;
    },
  },
};
