import type { Db, ObjectId } from 'mongodb';
import { createCommentCountLoader } from '../../features/social/comments.js';
import { createUserLoaders } from '../../features/users/loaders.js';

export function createLoaders(db: Db, viewer: () => ObjectId | null) {
  return {
    users: createUserLoaders(db, viewer),
    commentCount: createCommentCountLoader(db),
  };
}

export type Loaders = ReturnType<typeof createLoaders>;
