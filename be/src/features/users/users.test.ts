import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { signUp, startTestApp, type TestApp } from '../../test/harness.js';

const fields = 'id displayName followerCount followingCount isFollowing isMe';
const user = `query ($id: ID!) { user(id: $id) { ${fields} } }`;
const follow = `mutation ($id: ID!) { follow(userId: $id) { ${fields} } }`;
const unfollow = `mutation ($id: ID!) { unfollow(userId: $id) { ${fields} } }`;

describe('users', () => {
  let app: TestApp;
  let ana: Awaited<ReturnType<typeof signUp>>;
  let budi: Awaited<ReturnType<typeof signUp>>;

  beforeAll(async () => {
    app = await startTestApp();
    ana = await signUp(app, 'ana');
    budi = await signUp(app, 'budi');
  });

  afterAll(async () => {
    await app.stop();
  });

  const codeOf = (response: { body: { errors?: { extensions: { code: string } }[] } }) =>
    response.body.errors?.[0]?.extensions.code;

  it('follows once however often it is asked, and unfollows', async () => {
    await app.graphql(follow, { id: budi.id }, ana.headers);
    const again = await app.graphql(follow, { id: budi.id }, ana.headers);
    expect(again.body.data.follow).toMatchObject({ followerCount: 1, isFollowing: true, isMe: false });

    const self = await app.graphql(user, { id: ana.id }, ana.headers);
    expect(self.body.data.user).toMatchObject({ followingCount: 1, followerCount: 0, isMe: true });

    const removed = await app.graphql(unfollow, { id: budi.id }, ana.headers);
    expect(removed.body.data.unfollow).toMatchObject({ followerCount: 0, isFollowing: false });
  });

  it('suggests only people not followed yet', async () => {
    const citra = await signUp(app, 'citra');
    await app.graphql(follow, { id: budi.id }, ana.headers);
    const response = await app.graphql('{ suggestedUsers { id } }', {}, ana.headers);
    expect(response.body.data.suggestedUsers).toEqual([{ id: citra.id }]);
  });

  it('never exposes an email on a profile', async () => {
    const response = await app.graphql(`query ($id: ID!) { user(id: $id) { email } }`, { id: budi.id }, ana.headers);
    expect(codeOf(response)).toBe('ERR_BAD_REQUEST');
  });

  it('refuses following yourself', async () => {
    expect(codeOf(await app.graphql(follow, { id: ana.id }, ana.headers))).toBe('ERR_VALIDATION');
  });

  it.each(['not-an-id', '0123456789abcdef01234567'])('answers not found for %s', async (id) => {
    expect(codeOf(await app.graphql(user, { id }, ana.headers))).toBe('ERR_NOT_FOUND');
    expect(codeOf(await app.graphql(follow, { id }, ana.headers))).toBe('ERR_NOT_FOUND');
  });

  it('rejects an out of range limit', async () => {
    const response = await app.graphql('{ suggestedUsers(limit: 51) { id } }', {}, ana.headers);
    expect(codeOf(response)).toBe('ERR_VALIDATION');
  });

  it('keeps profiles and follows behind sign in', async () => {
    expect(codeOf(await app.graphql(user, { id: budi.id }))).toBe('ERR_UNAUTHORIZED');
    expect(codeOf(await app.graphql(follow, { id: budi.id }))).toBe('ERR_UNAUTHORIZED');
    expect(codeOf(await app.graphql('{ suggestedUsers { id } }'))).toBe('ERR_UNAUTHORIZED');
  });
});
