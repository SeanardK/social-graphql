import type { Db, ObjectId } from 'mongodb';
import { appError } from '../../shared/graphql/errors.js';
import { parseId } from '../../shared/graphql/id.js';
import { postsCollection } from '../posts/model.js';
import { missingPost } from '../posts/service.js';

export async function setLike(db: Db, viewerId: ObjectId, postId: string, liked: boolean) {
  const post = await postsCollection(db).findOneAndUpdate(
    { _id: parseId(postId, missingPost) },
    liked ? { $addToSet: { likes: viewerId } } : { $pull: { likes: viewerId } },
    { returnDocument: 'after' },
  );
  if (!post) throw appError('ERR_NOT_FOUND', missingPost);
  return post;
}
