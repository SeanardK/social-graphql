import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { signUp, startTestApp, type TestApp } from '../../test/harness.js';

const create = `mutation ($body: String!) { createPost(body: $body) { id body createdAt author { id displayName } } }`;
const read = `query ($id: ID!) { post(id: $id) { body } }`;
const remove = `mutation ($id: ID!) { deletePost(id: $id) }`;
const timeline = `query ($id: ID!, $cursor: String) {
  user(id: $id) { posts(limit: 2, cursor: $cursor) { items { body } nextCursor } }
}`;

describe('posts', () => {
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
  const publish = async (body: string, headers: Record<string, string>) =>
    (await app.graphql(create, { body }, headers)).body.data.createPost.id as string;

  it('creates a trimmed post owned by the viewer and reads it back', async () => {
    const created = await app.graphql(create, { body: '  hello  ' }, ana.headers);
    expect(created.body.data.createPost).toMatchObject({ body: 'hello', author: { id: ana.id } });
    const found = await app.graphql(read, { id: created.body.data.createPost.id }, budi.headers);
    expect(found.body.data.post.body).toBe('hello');
  });

  it.each(['   ', 'x'.repeat(501)])('rejects an unusable body', async (body) => {
    expect(codeOf(await app.graphql(create, { body }, ana.headers))).toBe('ERR_VALIDATION');
  });

  it('lets only the author delete', async () => {
    const id = await publish('mine', ana.headers);
    expect(codeOf(await app.graphql(remove, { id }, budi.headers))).toBe('ERR_FORBIDDEN');
    expect((await app.graphql(read, { id }, ana.headers)).body.data.post.body).toBe('mine');

    expect((await app.graphql(remove, { id }, ana.headers)).body.data.deletePost).toBe(id);
    expect(codeOf(await app.graphql(read, { id }, ana.headers))).toBe('ERR_NOT_FOUND');
  });

  it('does not write or delete without sign in', async () => {
    const id = await publish('kept', ana.headers);
    const before = await app.db.collection('posts').countDocuments();
    expect(codeOf(await app.graphql(create, { body: 'nope' }))).toBe('ERR_UNAUTHORIZED');
    expect(codeOf(await app.graphql(remove, { id }))).toBe('ERR_UNAUTHORIZED');
    expect(await app.db.collection('posts').countDocuments()).toBe(before);
  });

  it('pages a profile newest first without repeats, even at the same instant', async () => {
    const citra = await signUp(app, 'citra');
    for (const body of ['one', 'two', 'three', 'four', 'five']) await publish(body, citra.headers);
    await app.db.collection('posts').updateMany({ body: { $in: ['two', 'three', 'four'] } }, [
      { $set: { createdAt: new Date('2026-01-01T00:00:00Z') } },
    ]);

    const seen: string[] = [];
    let cursor: string | null = null;
    do {
      const response = await app.graphql(timeline, { id: citra.id, cursor }, ana.headers);
      const page = response.body.data.user.posts;
      seen.push(...page.items.map((item: { body: string }) => item.body));
      cursor = page.nextCursor;
    } while (cursor);

    expect(seen).toEqual(['five', 'one', 'four', 'three', 'two']);
  });

  it('rejects a forged cursor', async () => {
    const response = await app.graphql(timeline, { id: ana.id, cursor: 'garbage' }, ana.headers);
    expect(codeOf(response)).toBe('ERR_BAD_REQUEST');
  });
});
