import { ObjectId, type Db } from 'mongodb';
import { z } from 'zod';
import { appError } from '../../shared/graphql/errors.js';
import { parseId } from '../../shared/graphql/id.js';
import { parseLimit } from '../../shared/graphql/limit.js';
import { paginate, type PageArgs } from '../../shared/graphql/page.js';
import { parseInput } from '../../shared/validate.js';
import { postsCollection, type PostDocument } from './model.js';

const postSchema = z.object({
  body: z.string().trim().min(1, 'Write something first.').max(500, 'Use at most 500 characters.'),
});

export const missingPost = 'That post was not found.';

export async function findPost(db: Db, id: string) {
  const post = await postsCollection(db).findOne({ _id: parseId(id, missingPost) });
  if (!post) throw appError('ERR_NOT_FOUND', missingPost);
  return post;
}

export async function createPost(db: Db, authorId: ObjectId, input: unknown): Promise<PostDocument> {
  const { body } = parseInput(postSchema, input);
  const post: PostDocument = { _id: new ObjectId(), authorId, body, createdAt: new Date(), likes: [] };
  await postsCollection(db).insertOne(post);
  return post;
}

export async function deletePost(db: Db, viewerId: ObjectId, id: string) {
  const post = await findPost(db, id);
  if (!post.authorId.equals(viewerId)) throw appError('ERR_FORBIDDEN', 'Only the author can delete this post.');
  await postsCollection(db).deleteOne({ _id: post._id, authorId: viewerId });
  return post._id;
}

export function postsByAuthor(db: Db, authorId: ObjectId, { cursor, limit }: PageArgs) {
  return paginate(postsCollection(db), { authorId }, { cursor, limit: parseLimit(limit), order: 'newest' });
}
