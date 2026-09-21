import type { Db, ObjectId } from 'mongodb';
import { createUserLoaders } from '../../features/users/loaders.js';

export function createLoaders(db: Db, viewer: () => ObjectId | null) {
  return {
    users: createUserLoaders(db, viewer),
  };
}

export type Loaders = ReturnType<typeof createLoaders>;
