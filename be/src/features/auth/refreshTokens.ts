import { createHash, randomBytes } from 'node:crypto';
import { ObjectId, type Db } from 'mongodb';
import { appError } from '../../shared/graphql/errors.js';

export const refreshLifetimeMs = 7 * 24 * 60 * 60 * 1000;

interface RefreshTokenDocument {
  _id: ObjectId;
  userId: ObjectId;
  familyId: ObjectId;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
}

const tokens = (db: Db) => db.collection<RefreshTokenDocument>('refreshTokens');

const hash = (token: string) => createHash('sha256').update(token).digest('hex');

const expired = () => appError('ERR_UNAUTHORIZED', 'Your session has ended. Sign in again.');

export async function ensureRefreshTokenIndexes(db: Db) {
  await tokens(db).createIndex({ tokenHash: 1 }, { unique: true });
  await tokens(db).createIndex({ familyId: 1 });
  await tokens(db).createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
}

export async function issueRefreshToken(db: Db, userId: ObjectId, familyId = new ObjectId()): Promise<string> {
  const token = randomBytes(32).toString('base64url');
  await tokens(db).insertOne({
    _id: new ObjectId(),
    userId,
    familyId,
    tokenHash: hash(token),
    expiresAt: new Date(Date.now() + refreshLifetimeMs),
    usedAt: null,
  });
  return token;
}

export async function rotateRefreshToken(db: Db, token: string | undefined) {
  if (!token) throw expired();
  const tokenHash = hash(token);
  const claimed = await tokens(db).findOneAndUpdate(
    { tokenHash, usedAt: null, expiresAt: { $gt: new Date() } },
    { $set: { usedAt: new Date() } },
  );
  if (!claimed) {
    await revokeRefreshToken(db, token);
    throw expired();
  }
  const next = await issueRefreshToken(db, claimed.userId, claimed.familyId);
  if (!(await tokens(db).findOne({ _id: claimed._id }))) {
    await tokens(db).deleteMany({ familyId: claimed.familyId });
    throw expired();
  }
  return { userId: claimed.userId, token: next };
}

export async function revokeRefreshToken(db: Db, token: string | undefined) {
  if (!token) return;
  const found = await tokens(db).findOne({ tokenHash: hash(token) });
  if (found) await tokens(db).deleteMany({ familyId: found.familyId });
}
