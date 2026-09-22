import type { Db } from 'mongodb';
import { ensureRefreshTokenIndexes } from '../../features/auth/refreshTokens.js';
import { ensurePostIndexes } from '../../features/posts/model.js';
import { ensureCommentIndexes } from '../../features/social/comments.js';
import { ensureUserIndexes } from '../../features/users/model.js';

export async function ensureIndexes(db: Db): Promise<void> {
  await ensureUserIndexes(db);
  await ensureRefreshTokenIndexes(db);
  await ensurePostIndexes(db);
  await ensureCommentIndexes(db);
}
