import type { Db } from 'mongodb';
import { ensureRefreshTokenIndexes } from '../../features/auth/refreshTokens.js';
import { ensureUserIndexes } from '../../features/users/model.js';

export async function ensureIndexes(db: Db): Promise<void> {
  await ensureUserIndexes(db);
  await ensureRefreshTokenIndexes(db);
}
