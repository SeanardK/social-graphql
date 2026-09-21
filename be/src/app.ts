import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express5';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { Db } from 'mongodb';
import type { Logger } from 'pino';
import { readViewerId } from './shared/auth/accessToken.js';
import { healthRouter } from './features/health/route.js';
import type { Env } from './shared/config/env.js';
import type { RequestContext } from './shared/graphql/context.js';
import { depthLimit } from './shared/graphql/depthLimit.js';
import { createFormatError } from './shared/graphql/formatError.js';
import { createLoaders } from './shared/graphql/loaders.js';
import { resolvers, typeDefs } from './shared/graphql/modules.js';
import { errorHandler } from './shared/http/errorHandler.js';
import { requestLog } from './shared/http/requestLog.js';
import { createRateLimiter } from './shared/rateLimit/rateLimit.js';

export interface AppDependencies {
  env: Env;
  db: Db;
  logger: Logger;
}

export interface App {
  express: Express;
  stop: () => Promise<void>;
}

export async function createApp({ env, db, logger }: AppDependencies): Promise<App> {
  const production = env.NODE_ENV === 'production';
  const apollo = new ApolloServer<RequestContext>({
    typeDefs,
    resolvers,
    introspection: !production,
    includeStacktraceInErrorResponses: false,
    validationRules: [depthLimit(7)],
    parseOptions: { maxTokens: 1000 },
    formatError: createFormatError(logger),
  });
  await apollo.start();

  const limiters = {
    auth: createRateLimiter(env.AUTH_RATE_LIMIT),
    refresh: createRateLimiter(env.AUTH_RATE_LIMIT * 3),
    write: createRateLimiter(env.WRITE_RATE_LIMIT),
  };

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', env.TRUST_PROXY);
  app.use(requestLog(logger));
  app.use(helmet({ contentSecurityPolicy: production ? undefined : false }));
  app.use(healthRouter(db));
  app.use(
    '/graphql',
    express.json({ limit: '20kb' }),
    expressMiddleware(apollo, {
      context: async ({ req, res }): Promise<RequestContext> => {
        const context: RequestContext = {
          db,
          env,
          limiters,
          request: req,
          response: res,
          viewerId: await readViewerId(req.headers.authorization, env.JWT_SECRET),
          loaders: createLoaders(db, () => context.viewerId),
        };
        return context;
      },
    }),
  );
  app.use(errorHandler(logger));

  return { express: app, stop: () => apollo.stop() };
}
