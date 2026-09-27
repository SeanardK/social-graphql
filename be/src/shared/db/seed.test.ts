import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startTestApp, type TestApp } from '../../test/harness.js';
import { loadEnv } from '../config/env.js';
import { seedDemoData } from './seed.js';

const base = { MONGO_URL: 'mongodb://localhost', JWT_SECRET: 'x'.repeat(32) };

describe('demo seed', () => {
  let app: TestApp;

  beforeAll(async () => {
    app = await startTestApp();
  });

  afterAll(async () => {
    await app.stop();
  });

  it('fills an empty database once with labelled accounts that can sign in', async () => {
    expect(await seedDemoData(app.db, 'demo-password')).toBe(true);
    expect(await seedDemoData(app.db, 'demo-password')).toBe(false);
    expect(await app.db.collection('users').countDocuments()).toBe(3);

    const login = await app.graphql(
      `mutation { login(input: { email: "demo-ana@example.test", password: "demo-password" }) { accessToken } }`,
    );
    const headers = { Authorization: `Bearer ${login.body.data.login.accessToken}` };
    const feed = await app.graphql('{ feed { items { body } } }', {}, headers);
    const bodies: string[] = feed.body.data.feed.items.map((item: { body: string }) => item.body);
    expect(bodies).toHaveLength(2);
    expect(bodies.every((body) => body.startsWith('Demo post:'))).toBe(true);
  });

  it('refuses to start seeding without a password', () => {
    expect(() => loadEnv({ ...base, RUN_SEED: 'true' })).toThrow('SEED_PASSWORD');
    expect(loadEnv(base).RUN_SEED).toBe(false);
  });
});
