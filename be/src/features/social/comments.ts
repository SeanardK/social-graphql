import DataLoader from 'dataloader';
import { ObjectId, type Db } from 'mongodb';
import { z } from 'zod';
import { parseLimit } from '../../shared/graphql/limit.js';
import { paginate, type PageArgs } from '../../shared/graphql/page.js';
import { parseInput } from '../../shared/validate.js';
import { findPost } from '../posts/service.js';

export interface CommentDocument {
  _id: ObjectId;
  postId: ObjectId;
  authorId: ObjectId;
  body: string;
  createdAt: Date;
}

const commentSchema = z.object({
  body: z.string().trim().min(1, 'Write something first.').max(300, 'Use at most 300 characters.'),
});

export const commentsCollection = (db: Db) => db.collection<CommentDocument>('comments');

export async function ensureCommentIndexes(db: Db) {
  await commentsCollection(db).createIndex({ postId: 1, createdAt: 1, _id: 1 });
}

export async function addComment(db: Db, authorId: ObjectId, postId: string, input: unknown) {
  const { body } = parseInput(commentSchema, input);
  const post = await findPost(db, postId);
  const comment: CommentDocument = { _id: new ObjectId(), postId: post._id, authorId, body, createdAt: new Date() };
  await commentsCollection(db).insertOne(comment);
  return comment;
}

export function commentsOf(db: Db, postId: ObjectId, { cursor, limit }: PageArgs) {
  return paginate(commentsCollection(db), { postId }, { cursor, limit: parseLimit(limit), order: 'oldest' });
}

export async function removeCommentsOf(db: Db, postId: ObjectId) {
  await commentsCollection(db).deleteMany({ postId });
}

export function createCommentCountLoader(db: Db) {
  return new DataLoader(
    async (ids: readonly ObjectId[]) => {
      const rows = await commentsCollection(db)
        .aggregate<{ _id: ObjectId; total: number }>([
          { $match: { postId: { $in: [...ids] } } },
          { $group: { _id: '$postId', total: { $sum: 1 } } },
        ])
        .toArray();
      const totals = new Map(rows.map((row) => [row._id.toHexString(), row.total]));
      return ids.map((id) => totals.get(id.toHexString()) ?? 0);
    },
    { cacheKeyFn: (id) => id.toHexString() },
  );
}
