import type { UserDocument } from './model.js';

export const userTypeDefs = `#graphql
  type User {
    id: ID!
    displayName: String!
    createdAt: String!
  }
`;

export const userResolvers = {
  User: {
    id: (user: UserDocument) => user._id.toHexString(),
    createdAt: (user: UserDocument) => user.createdAt.toISOString(),
  },
};
