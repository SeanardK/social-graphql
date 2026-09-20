import argon2 from 'argon2';
import { MongoServerError, ObjectId, type Db } from 'mongodb';
import { appError } from '../../shared/graphql/errors.js';
import { parseInput } from '../../shared/validate.js';
import { usersCollection, type UserDocument } from '../users/model.js';
import { loginSchema, registerSchema } from './validation.js';

const missingUserHash = argon2.hash('no account uses this password');

export async function registerUser(db: Db, input: unknown): Promise<UserDocument> {
  const { email, password, displayName } = parseInput(registerSchema, input);
  const user: UserDocument = {
    _id: new ObjectId(),
    email,
    displayName,
    passwordHash: await argon2.hash(password),
    following: [],
    createdAt: new Date(),
  };
  try {
    await usersCollection(db).insertOne(user);
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) {
      throw appError('ERR_CONFLICT', 'That email is already registered.');
    }
    throw error;
  }
  return user;
}

export async function verifyCredentials(db: Db, input: unknown): Promise<UserDocument> {
  const { email, password } = parseInput(loginSchema, input);
  const user = await usersCollection(db).findOne({ email });
  const matches = await argon2.verify(user?.passwordHash ?? (await missingUserHash), password);
  if (!user || !matches) throw appError('ERR_UNAUTHORIZED', 'Email or password is wrong.');
  return user;
}
