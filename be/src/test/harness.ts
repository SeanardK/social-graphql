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
    JWT_SECRET: 'test-only-secret-that-is-long-enough-1234',
    AUTH_RATE_LIMIT: '1000',
    WRITE_RATE_LIMIT: '1000',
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

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

export async function signUp(app: TestApp, name: string) {
  const response = await app.graphql(
    `mutation ($input: RegisterInput!) { register(input: $input) { accessToken account { user { id } } } }`,
    { input: { email: `${name}@example.test`, password: 'password123', displayName: `Demo ${name}` } },
  );
  const { accessToken, account } = response.body.data.register;
  return { id: account.user.id as string, headers: bearer(accessToken as string), cookies: response.headers['set-cookie'] };
}
