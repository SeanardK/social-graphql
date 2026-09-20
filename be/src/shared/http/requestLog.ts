import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import type { Logger } from 'pino';

export function requestLog(logger: Logger) {
  return (request: Request, response: Response, next: NextFunction) => {
    const requestId = randomUUID();
    const started = Date.now();
    const path = request.path;
    response.setHeader('X-Request-Id', requestId);
    response.on('finish', () => {
      logger.info(
        { requestId, method: request.method, path, status: response.statusCode, ms: Date.now() - started },
        'request',
      );
    });
    next();
  };
}
