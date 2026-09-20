import type { Db } from 'mongodb';

export interface RequestContext {
  db: Db;
}
