import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { logger } from '../lib/logger';

declare global {
  namespace Express {
    interface Request {
      correlationId?: string;
    }
  }
}

export const requestLoggingMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const correlationId = req.headers['x-correlation-id'] as string || uuidv4();
  req.correlationId = correlationId;

  const startTime = Date.now();

  // Log request
  logger.info(
    {
      correlationId,
      method: req.method,
      path: req.path,
      query: req.query,
      userAgent: req.get('user-agent'),
      ip: req.ip,
    },
    'Incoming request'
  );

  // Log response
  const originalSend = res.send;
  res.send = function (data) {
    const duration = Date.now() - startTime;
    const statusCode = res.statusCode;

    const level = statusCode < 400 ? 'info' : statusCode < 500 ? 'warn' : 'error';

    logger[level](
      {
        correlationId,
        method: req.method,
        path: req.path,
        statusCode,
        duration,
      },
      'Request completed'
    );

    return originalSend.call(this, data);
  };

  next();
};

export const getCorrelationId = (req: Request): string => {
  return req.correlationId || 'unknown';
};
