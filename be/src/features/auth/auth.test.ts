import { SignJWT } from 'jose';
import { ObjectId } from 'mongodb';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { tokenAudience, tokenIssuer } from '../../shared/auth/accessToken.js';
import { bearer, signUp, startTestApp, type TestApp } from '../../test/harness.js';

const register = `mutation ($input: RegisterInput!) {
  register(input: $input) { accessToken account { email user { id displayName } } }
}`;
const login = `mutation ($input: LoginInput!) { login(input: $input) { accessToken account { email } } }`;
const me = '{ me { email user { displayName } } }';

describe('auth', () => {
  let app: TestApp;

  beforeAll(async () => {
    app = await startTestApp();
  });

  afterAll(async () => {
    await app.stop();
  });

  it('registers with a lowercase email and a hashed password', async () => {
    const response = await app.graphql(register, {
      input: { email: ' Demo.One@Example.test ', password: 'password123', displayName: ' Demo One ' },
    });
    expect(response.body.data.register.account).toMatchObject({
      email: 'demo.one@example.test',
      user: { displayName: 'Demo One' },
    });
    const stored = await app.db.collection('users').findOne({ email: 'demo.one@example.test' });
    expect(stored?.passwordHash).toMatch(/^\$argon2id\$/);

    const token = response.body.data.register.accessToken as string;
    const current = await app.graphql(me, {}, bearer(token));
    expect(current.body.data.me.user.displayName).toBe('Demo One');
  });

  it('refuses a duplicate email', async () => {
    const input = { email: 'twice@example.test', password: 'password123', displayName: 'Twice' };
    await app.graphql(register, { input });
    const again = await app.graphql(register, { input: { ...input, email: 'TWICE@example.test' } });
    expect(again.body.errors[0].extensions.code).toBe('ERR_CONFLICT');
  });

  it('names every invalid field', async () => {
    const response = await app.graphql(register, { input: { email: 'nope', password: 'short', displayName: ' ' } });
    expect(response.body.errors[0].extensions.code).toBe('ERR_VALIDATION');
    expect(Object.keys(response.body.errors[0].extensions.fields).sort()).toEqual(['displayName', 'email', 'password']);
  });

  it('logs in and hides which part of the credentials was wrong', async () => {
    await signUp(app, 'login');
    const good = await app.graphql(login, { input: { email: 'login@example.test', password: 'password123' } });
    expect(good.body.data.login.accessToken).toBeTruthy();

    const wrong = await app.graphql(login, { input: { email: 'login@example.test', password: 'wrong-password' } });
    const unknown = await app.graphql(login, { input: { email: 'ghost@example.test', password: 'wrong-password' } });
    expect(wrong.body.errors[0].extensions.code).toBe('ERR_UNAUTHORIZED');
    expect(unknown.body.errors[0].message).toBe(wrong.body.errors[0].message);
  });

  const forge = (options: { secret?: string; audience?: string; expires?: string }) =>
    new SignJWT()
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(new ObjectId().toHexString())
      .setIssuer(tokenIssuer)
      .setAudience(options.audience ?? tokenAudience)
      .setExpirationTime(options.expires ?? '5m')
      .sign(new TextEncoder().encode(options.secret ?? app.env.JWT_SECRET));

  it.each([
    ['no token', async () => ({})],
    ['a malformed token', async () => bearer('not-a-token')],
    ['a foreign signature', async () => bearer(await forge({ secret: 'x'.repeat(40) }))],
    ['a wrong audience', async () => bearer(await forge({ audience: 'someone-else' }))],
    ['an expired token', async () => bearer(await forge({ expires: '-1m' }))],
    ['an account that does not exist', async () => bearer(await forge({}))],
  ])('rejects me with %s', async (_label, headers) => {
    const response = await app.graphql(me, {}, await headers());
    expect(response.body.errors[0].extensions.code).toBe('ERR_UNAUTHORIZED');
  });
});

describe('auth rate limit', () => {
  let app: TestApp;

  beforeAll(async () => {
    app = await startTestApp({ AUTH_RATE_LIMIT: '2' });
  });

  afterAll(async () => {
    await app.stop();
  });

  it('stops repeated sign in attempts from one address', async () => {
    const attempt = () =>
      app.graphql(login, { input: { email: 'a@example.test', password: 'wrong-password' } });
    const codes: string[] = [];
    for (let index = 0; index < 3; index += 1) {
      codes.push((await attempt()).body.errors[0].extensions.code);
    }
    expect(codes).toEqual(['ERR_UNAUTHORIZED', 'ERR_UNAUTHORIZED', 'ERR_RATE_LIMITED']);
  });
});
