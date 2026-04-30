import { Request, Response, NextFunction } from 'express';
import { logger } from '../lib/logger';
import { cacheIncrBy, cacheSet, cacheGetRange, getRedis } from '../lib/redis';

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;

export const otpRateLimiterRedis = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';

  if (!phone) {
    return res.status(400).json({
      success: false,
      message: 'Phone is required',
    });
  }

  try {
    const redis = getRedis();
    const key = `otp:${phone}`;
    const currentCount = await cacheGetRange(key);

    if (currentCount >= MAX_REQUESTS) {
      logger.warn({ phone, attempts: currentCount }, 'OTP rate limit exceeded');
      return res.status(429).json({
        success: false,
        message: 'Too many OTP requests. Please try again later.',
      });
    }

    await cacheIncrBy(key, 1);

    // Set expiry on first request
    if (currentCount === 0) {
      await redis.expire(key, Math.ceil(WINDOW_MS / 1000));
    }

    next();
  } catch (error) {
    logger.error({ error, phone }, 'OTP rate limiter error');
    // Fail open - allow request if Redis fails
    next();
  }
};
