import { randomUUID } from 'node:crypto';
import { pino } from 'pino';
import request from 'supertest';
import { createApp } from '../app.js';
import { loadEnv } from '../shared/config/env.js';
import { ensureIndexes } from '../shared/db/indexes.js';
import { connectMongo } from '../shared/db/mongo.js';

export async function startTestApp(overrides: Record<string, string> = {}) {
  const env = loadEnv({
    MONGO_URL: process.env.TEST_MONGO_URL ?? 'mongodb://localhost:27018',
    MONGO_DB: `test_${randomUUID().replaceAll('-', '')}`,
    LOG_LEVEL: 'silent',
    NODE_ENV: 'test',
    ...overrides,
  });
  const logger = pino({ level: env.LOG_LEVEL });
  const { client, db } = await connectMongo(env.MONGO_URL, env.MONGO_DB);
  await ensureIndexes(db);
  const app = await createApp({ env, db, logger });

  const graphql = (query: string, variables: Record<string, unknown> = {}, headers: Record<string, string> = {}) =>
    request(app.express).post('/graphql').set(headers).send({ query, variables });

  const stop = async () => {
    await app.stop();
    await db.dropDatabase();
    await client.close();
  };

  return { env, db, client, express: app.express, graphql, stop };
}

export type TestApp = Awaited<ReturnType<typeof startTestApp>>;
