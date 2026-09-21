import type { Db, ObjectId } from 'mongodb';
import { appError } from '../../shared/graphql/errors.js';
import { parseId } from '../../shared/graphql/id.js';
import { usersCollection } from './model.js';

const missing = 'That person was not found.';

export async function findUser(db: Db, id: string) {
  const user = await usersCollection(db).findOne({ _id: parseId(id, missing) });
  if (!user) throw appError('ERR_NOT_FOUND', missing);
  return user;
}

export async function setFollowing(db: Db, viewerId: ObjectId, targetId: string, following: boolean) {
  const target = await findUser(db, targetId);
  if (target._id.equals(viewerId)) {
    throw appError('ERR_VALIDATION', 'Check the highlighted fields.', { userId: 'You cannot follow yourself.' });
  }
  await usersCollection(db).updateOne(
    { _id: viewerId },
    following ? { $addToSet: { following: target._id } } : { $pull: { following: target._id } },
  );
  return target;
}

export async function followingOf(db: Db, userId: ObjectId): Promise<ObjectId[]> {
  const user = await usersCollection(db).findOne({ _id: userId }, { projection: { following: 1 } });
  return user?.following ?? [];
}

export async function suggestUsers(db: Db, viewerId: ObjectId, limit: number) {
  const excluded = [viewerId, ...(await followingOf(db, viewerId))];
  return usersCollection(db)
    .find({ _id: { $nin: excluded } })
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit)
    .toArray();
}
