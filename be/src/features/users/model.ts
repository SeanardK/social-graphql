import type { Db, ObjectId } from 'mongodb';

export interface UserDocument {
  _id: ObjectId;
  email: string;
  passwordHash: string;
  displayName: string;
  following: ObjectId[];
  createdAt: Date;
}

export const usersCollection = (db: Db) => db.collection<UserDocument>('users');

export async function ensureUserIndexes(db: Db) {
  await usersCollection(db).createIndex({ email: 1 }, { unique: true });
  await usersCollection(db).createIndex({ following: 1 });
}
