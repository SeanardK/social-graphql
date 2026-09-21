import type { Request, Response } from 'express';
import type { Db, ObjectId } from 'mongodb';
import type { Env } from '../config/env.js';
import type { RateLimiter } from '../rateLimit/rateLimit.js';
import type { Loaders } from './loaders.js';

export interface Limiters {
  auth: RateLimiter;
  refresh: RateLimiter;
  write: RateLimiter;
}

export interface RequestContext {
  db: Db;
  env: Env;
  request: Request;
  response: Response;
  limiters: Limiters;
  loaders: Loaders;
  viewerId: ObjectId | null;
}
