import type { Db, ObjectId } from 'mongodb';

export interface PostDocument {
  _id: ObjectId;
  authorId: ObjectId;
  body: string;
  createdAt: Date;
  likes: ObjectId[];
}

export const postsCollection = (db: Db) => db.collection<PostDocument>('posts');

export async function ensurePostIndexes(db: Db) {
  await postsCollection(db).createIndex({ authorId: 1, createdAt: -1, _id: -1 });
}
