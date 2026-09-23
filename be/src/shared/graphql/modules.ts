import { authResolvers, authTypeDefs } from '../../features/auth/schema.js';
import { feedResolvers, feedTypeDefs } from '../../features/feed/schema.js';
import { healthResolvers, healthTypeDefs } from '../../features/health/schema.js';
import { postResolvers, postTypeDefs } from '../../features/posts/schema.js';
import { socialResolvers, socialTypeDefs } from '../../features/social/schema.js';
import { userResolvers, userTypeDefs } from '../../features/users/schema.js';
import { guardResolvers } from './guard.js';

export const typeDefs = [healthTypeDefs, authTypeDefs, userTypeDefs, postTypeDefs, socialTypeDefs, feedTypeDefs];

export const resolvers = guardResolvers([healthResolvers, authResolvers, userResolvers, postResolvers, socialResolvers, feedResolvers]);
