import { authResolvers, authTypeDefs } from '../../features/auth/schema.js';
import { healthResolvers, healthTypeDefs } from '../../features/health/schema.js';
import { userResolvers, userTypeDefs } from '../../features/users/schema.js';
import { guardResolvers } from './guard.js';

export const typeDefs = [healthTypeDefs, authTypeDefs, userTypeDefs];

export const resolvers = guardResolvers([healthResolvers, authResolvers, userResolvers]);
