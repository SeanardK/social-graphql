import type { Db } from 'mongodb';
import { ensureUserIndexes } from '../../features/users/model.js';

export async function ensureIndexes(db: Db): Promise<void> {
  await ensureUserIndexes(db);
}
