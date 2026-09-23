import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { signUp, startTestApp, type TestApp } from '../../test/harness.js';

const feed = `query ($cursor: String, $limit: Int) {
  feed(cursor: $cursor, limit: $limit) {
    items { body likeCount likedByMe commentCount author { displayName isFollowing } comments { items { body author { displayName } } } }
    nextCursor
  }
}`;

describe('feed', () => {
  let app: TestApp;
  let ana: Awaited<ReturnType<typeof signUp>>;
  let budi: Awaited<ReturnType<typeof signUp>>;
  let citra: Awaited<ReturnType<typeof signUp>>;

  beforeAll(async () => {
    app = await startTestApp();
    ana = await signUp(app, 'ana');
    budi = await signUp(app, 'budi');
    citra = await signUp(app, 'citra');
    for (const [writer, body] of [
      [budi, 'from budi'],
      [citra, 'from citra'],
      [ana, 'from ana'],
      [budi, 'budi again'],
    ] as const) {
      await app.graphql('mutation ($body: String!) { createPost(body: $body) { id } }', { body }, writer.headers);
    }
    await app.graphql('mutation ($id: ID!) { follow(userId: $id) { id } }', { id: budi.id }, ana.headers);
  });

  afterAll(async () => {
    await app.stop();
  });

  const bodies = (items: { body: string }[]) => items.map((item) => item.body);

  it('holds followed and own posts, newest first, in one request', async () => {
    const response = await app.graphql(feed, {}, ana.headers);
    expect(response.body.errors).toBeUndefined();
    expect(bodies(response.body.data.feed.items)).toEqual(['budi again', 'from ana', 'from budi']);
    expect(response.body.data.feed.items[0]).toMatchObject({
      likeCount: 0,
      commentCount: 0,
      author: { displayName: 'Demo budi', isFollowing: true },
    });
  });

  it('pages with a cursor', async () => {
    const first = (await app.graphql(feed, { limit: 2 }, ana.headers)).body.data.feed;
    const rest = (await app.graphql(feed, { limit: 2, cursor: first.nextCursor }, ana.headers)).body.data.feed;
    expect(bodies(rest.items)).toEqual(['from budi']);
    expect(rest.nextCursor).toBeNull();
  });

  it('looks up authors in one batch', async () => {
    const users = app.db.collection('users');
    const collection = vi.spyOn(app.db, 'collection');
    await app.graphql('{ feed { items { author { displayName } } } }', {}, ana.headers);
    const userReads = collection.mock.calls.filter(([name]) => name === users.collectionName);
    expect(userReads.length).toBeLessThanOrEqual(2);
    collection.mockRestore();
  });

  it('drops posts after unfollowing', async () => {
    await app.graphql('mutation ($id: ID!) { unfollow(userId: $id) { id } }', { id: budi.id }, ana.headers);
    const response = await app.graphql(feed, {}, ana.headers);
    expect(bodies(response.body.data.feed.items)).toEqual(['from ana']);
  });

  it('is closed to anonymous callers', async () => {
    const response = await app.graphql(feed);
    expect(response.body.errors[0].extensions.code).toBe('ERR_UNAUTHORIZED');
  });
});
