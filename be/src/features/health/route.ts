import { Router } from 'express';
import type { Db } from 'mongodb';
import { ping } from '../../shared/db/mongo.js';

export function healthRouter(db: Db): Router {
  const router = Router();
  router.get('/api/health', async (_request, response) => {
    if (await ping(db)) {
      response.json({ message: 'Service is healthy.', data: { status: 'ok' } });
      return;
    }
    response.status(503).json({ message: 'Database is unavailable.', code: 'ERR_UNAVAILABLE' });
  });
  return router;
}
