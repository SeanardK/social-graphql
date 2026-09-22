import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { signUp, startTestApp, type TestApp } from '../../test/harness.js';

const add = `mutation ($id: ID!, $body: String!) { addComment(postId: $id, body: $body) { body author { id } } }`;
const read = `query ($id: ID!, $cursor: String) {
  post(id: $id) { commentCount comments(limit: 2, cursor: $cursor) { items { body } nextCursor } }
}`;

describe('comments', () => {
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
  const publish = async () =>
    (await app.graphql('mutation { createPost(body: "talk") { id } }', {}, ana.headers)).body.data.createPost
      .id as string;

  it('adds comments and pages them oldest first', async () => {
    const id = await publish();
    for (const body of ['first', 'second', 'third']) {
      const added = await app.graphql(add, { id, body: ` ${body} ` }, budi.headers);
      expect(added.body.data.addComment).toEqual({ body, author: { id: budi.id } });
    }

    const first = (await app.graphql(read, { id }, ana.headers)).body.data.post;
    expect(first.commentCount).toBe(3);
    expect(first.comments.items).toEqual([{ body: 'first' }, { body: 'second' }]);
    const rest = (await app.graphql(read, { id, cursor: first.comments.nextCursor }, ana.headers)).body.data.post;
    expect(rest.comments).toEqual({ items: [{ body: 'third' }], nextCursor: null });
  });

  it('removes comments with their post', async () => {
    const id = await publish();
    await app.graphql(add, { id, body: 'doomed' }, budi.headers);
    await app.graphql('mutation ($id: ID!) { deletePost(id: $id) }', { id }, ana.headers);
    expect(await app.db.collection('comments').countDocuments({ body: 'doomed' })).toBe(0);
  });

  it('rejects unusable text, a missing post, and anonymous writers', async () => {
    const id = await publish();
    expect(codeOf(await app.graphql(add, { id, body: ' ' }, budi.headers))).toBe('ERR_VALIDATION');
    expect(codeOf(await app.graphql(add, { id, body: 'x'.repeat(301) }, budi.headers))).toBe('ERR_VALIDATION');
    expect(codeOf(await app.graphql(add, { id: '0123456789abcdef01234567', body: 'hi' }, budi.headers))).toBe(
      'ERR_NOT_FOUND',
    );
    expect(codeOf(await app.graphql(add, { id, body: 'hi' }))).toBe('ERR_UNAUTHORIZED');
    expect(await app.db.collection('comments').countDocuments({ body: 'hi' })).toBe(0);
  });
});
