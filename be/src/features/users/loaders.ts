import DataLoader from 'dataloader';
import type { Db, ObjectId } from 'mongodb';
import { usersCollection } from './model.js';
import { followingOf } from './service.js';

export function createUserLoaders(db: Db, viewer: () => ObjectId | null) {
  const byId = new DataLoader(
    async (ids: readonly ObjectId[]) => {
      const users = await usersCollection(db)
        .find({ _id: { $in: [...ids] } })
        .toArray();
      const found = new Map(users.map((user) => [user._id.toHexString(), user]));
      return ids.map((id) => found.get(id.toHexString()) ?? new Error('Missing user.'));
    },
    { cacheKeyFn: (id) => id.toHexString() },
  );

  const followerCount = new DataLoader(
    async (ids: readonly ObjectId[]) => {
      const rows = await usersCollection(db)
        .aggregate<{ _id: ObjectId; total: number }>([
          { $match: { following: { $in: [...ids] } } },
          { $unwind: '$following' },
          { $match: { following: { $in: [...ids] } } },
          { $group: { _id: '$following', total: { $sum: 1 } } },
        ])
        .toArray();
      const totals = new Map(rows.map((row) => [row._id.toHexString(), row.total]));
      return ids.map((id) => totals.get(id.toHexString()) ?? 0);
    },
    { cacheKeyFn: (id) => id.toHexString() },
  );

  let viewerFollowing: Promise<Set<string>> | null = null;

  return {
    byId,
    followerCount,
    viewerFollowing() {
      const id = viewer();
      viewerFollowing ??= (id ? followingOf(db, id) : Promise.resolve([])).then(
        (following) => new Set(following.map((entry) => entry.toHexString())),
      );
      return viewerFollowing;
    },
    forgetFollows() {
      viewerFollowing = null;
      followerCount.clearAll();
      byId.clearAll();
    },
  };
}
