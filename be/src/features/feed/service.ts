import type { Db, ObjectId } from 'mongodb';
import { parseLimit } from '../../shared/graphql/limit.js';
import { paginate, type PageArgs } from '../../shared/graphql/page.js';
import { postsCollection } from '../posts/model.js';
import { followingOf } from '../users/service.js';

export async function timeline(db: Db, viewerId: ObjectId, { cursor, limit }: PageArgs) {
  const authors = [viewerId, ...(await followingOf(db, viewerId))];
  return paginate(
    postsCollection(db),
    { authorId: { $in: authors } },
    { cursor, limit: parseLimit(limit), order: 'newest' },
  );
}
