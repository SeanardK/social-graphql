import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { signUp, startTestApp, type TestApp } from '../../test/harness.js';

describe('refresh rotation', () => {
  let app: TestApp;

  beforeAll(async () => {
    app = await startTestApp();
  });

  afterAll(async () => {
    await app.stop();
  });

  const call = (query: string, cookie?: string) => {
    const pending = request(app.express).post('/graphql');
    if (cookie) pending.set('Cookie', cookie);
    return pending.send({ query });
  };
  const refresh = (cookie?: string) => call('mutation { refresh { accessToken account { email } } }', cookie);
  const cookieOf = (header: unknown) => (header as string[])[0]!.split(';')[0]!;
  const codeOf = (response: request.Response) => response.body.errors?.[0]?.extensions.code;

  it('sets a locked down cookie at sign up', async () => {
    const { cookies } = await signUp(app, 'cookie');
    const header = (cookies as unknown as string[])[0]!;
    expect(header).toContain('HttpOnly');
    expect(header).toContain('Secure');
    expect(header).toContain('SameSite=Strict');
    expect(header).toContain('Path=/graphql');
    const stored = await app.db.collection('refreshTokens').findOne({});
    expect(header).not.toContain(stored!.tokenHash as string);
  });

  it('swaps the token and keeps the session', async () => {
    const first = cookieOf((await signUp(app, 'rotate')).cookies);
    const response = await refresh(first);
    expect(response.body.data.refresh.account.email).toBe('rotate@example.test');
    expect(response.body.data.refresh.accessToken).toBeTruthy();
    expect(cookieOf(response.headers['set-cookie'])).not.toBe(first);
  });

  it('revokes the whole session when a spent token returns', async () => {
    const first = cookieOf((await signUp(app, 'replay')).cookies);
    const second = cookieOf((await refresh(first)).headers['set-cookie']);
    expect(codeOf(await refresh(first))).toBe('ERR_UNAUTHORIZED');
    expect(codeOf(await refresh(second))).toBe('ERR_UNAUTHORIZED');
  });

  it('rejects a missing, unknown, or expired token', async () => {
    expect(codeOf(await refresh())).toBe('ERR_UNAUTHORIZED');
    expect(codeOf(await refresh('refresh_token=made-up'))).toBe('ERR_UNAUTHORIZED');
    const cookie = cookieOf((await signUp(app, 'stale')).cookies);
    await app.db.collection('refreshTokens').updateMany({}, { $set: { expiresAt: new Date(0) } });
    expect(codeOf(await refresh(cookie))).toBe('ERR_UNAUTHORIZED');
  });

  it('ends the session on logout', async () => {
    const cookie = cookieOf((await signUp(app, 'leaver')).cookies);
    const response = await call('mutation { logout }', cookie);
    expect(response.body.data.logout).toBe(true);
    expect((response.headers['set-cookie'] as unknown as string[])[0]).toContain('refresh_token=;');
    expect(codeOf(await refresh(cookie))).toBe('ERR_UNAUTHORIZED');
  });
});
