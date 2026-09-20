import type { NextFunction, Request, Response } from 'express';
import type { Logger } from 'pino';

export function errorHandler(logger: Logger) {
  return (error: unknown, _request: Request, response: Response, next: NextFunction) => {
    if (response.headersSent) {
      next(error);
      return;
    }
    const status = (error as { status?: number }).status ?? 500;
    if (status >= 500) {
      logger.error({ err: error }, 'request failed');
      response.status(status).json({ message: 'Something went wrong.', code: 'ERR_INTERNAL' });
      return;
    }
    response.status(status).json({ message: 'The request could not be read.', code: 'ERR_BAD_REQUEST' });
  };
}
