import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { signUp, startTestApp, type TestApp } from '../../test/harness.js';

const like = `mutation ($id: ID!) { like(postId: $id) { likeCount likedByMe } }`;
const unlike = `mutation ($id: ID!) { unlike(postId: $id) { likeCount likedByMe } }`;
const read = `query ($id: ID!) { post(id: $id) { likeCount likedByMe } }`;

describe('likes', () => {
  let app: TestApp;
  let ana: Awaited<ReturnType<typeof signUp>>;
  let budi: Awaited<ReturnType<typeof signUp>>;
  let id: string;

  beforeAll(async () => {
    app = await startTestApp();
    ana = await signUp(app, 'ana');
    budi = await signUp(app, 'budi');
    const created = await app.graphql('mutation { createPost(body: "like me") { id } }', {}, ana.headers);
    id = created.body.data.createPost.id;
  });

  afterAll(async () => {
    await app.stop();
  });

  it('counts each person once and is per viewer', async () => {
    await app.graphql(like, { id }, budi.headers);
    const again = await app.graphql(like, { id }, budi.headers);
    expect(again.body.data.like).toEqual({ likeCount: 1, likedByMe: true });

    const owner = await app.graphql(read, { id }, ana.headers);
    expect(owner.body.data.post).toEqual({ likeCount: 1, likedByMe: false });

    await app.graphql(unlike, { id }, budi.headers);
    const removed = await app.graphql(unlike, { id }, budi.headers);
    expect(removed.body.data.unlike).toEqual({ likeCount: 0, likedByMe: false });
  });

  it('answers not found for a missing post', async () => {
    const response = await app.graphql(like, { id: '0123456789abcdef01234567' }, budi.headers);
    expect(response.body.errors[0].extensions.code).toBe('ERR_NOT_FOUND');
  });

  it('does not change likes without sign in', async () => {
    const response = await app.graphql(like, { id });
    expect(response.body.errors[0].extensions.code).toBe('ERR_UNAUTHORIZED');
    expect((await app.graphql(read, { id }, ana.headers)).body.data.post.likeCount).toBe(0);
  });
});
