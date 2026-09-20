import { signAccessToken } from '../../shared/auth/accessToken.js';
import type { RequestContext } from '../../shared/graphql/context.js';
import { appError } from '../../shared/graphql/errors.js';
import { requireViewer } from '../../shared/graphql/guard.js';
import { usersCollection, type UserDocument } from '../users/model.js';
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
  }
`;

const account = (user: UserDocument) => ({ email: user.email, user });

async function startSession(context: RequestContext, user: UserDocument) {
  context.viewerId = user._id;
  return {
    accessToken: await signAccessToken(user._id, context.env.JWT_SECRET),
    account: account(user),
  };
}

const limitByAddress = (context: RequestContext) => context.limiters.auth.consume(context.request.ip ?? 'unknown');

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
  },
};
