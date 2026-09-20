import type { Db } from 'mongodb';

export type IndexSetup = (db: Db) => Promise<unknown>;

const setups: IndexSetup[] = [];

export async function ensureIndexes(db: Db): Promise<void> {
  for (const setup of setups) await setup(db);
}
