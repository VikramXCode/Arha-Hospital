import { createClient } from 'redis';
import { logger } from './logger';
import { env } from '../config/env';

let redisClient: ReturnType<typeof createClient> | null = null;

export const initRedis = async () => {
  try {
    redisClient = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
      socket: {
        reconnectStrategy: (retries) => {
          if (retries > 10) {
            logger.error('Max Redis reconnection attempts reached');
            return new Error('Max retries exceeded');
          }
          return retries * 100;
        },
      },
    });

    redisClient.on('error', (err) => {
      logger.error({ error: err }, 'Redis error');
    });

    redisClient.on('connect', () => {
      logger.info('Redis connected');
    });

    redisClient.on('disconnect', () => {
      logger.warn('Redis disconnected');
    });

    await redisClient.connect();
    logger.info('Redis client initialized');
  } catch (error) {
    logger.error({ error }, 'Failed to initialize Redis');
    process.exit(1);
  }
};

export const getRedis = () => {
  if (!redisClient) {
    throw new Error('Redis not initialized');
  }
  return redisClient;
};

export const closeRedis = async () => {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
  }
};

// Cache utility functions
export const cacheGet = async (key: string) => {
  try {
    const redis = getRedis();
    const value = await redis.get(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    logger.warn({ error, key }, 'Cache get failed');
    return null;
  }
};

export const cacheSet = async (key: string, value: any, ttlSeconds?: number) => {
  try {
    const redis = getRedis();
    const serialized = JSON.stringify(value);
    if (ttlSeconds) {
      await redis.setEx(key, ttlSeconds, serialized);
    } else {
      await redis.set(key, serialized);
    }
  } catch (error) {
    logger.warn({ error, key }, 'Cache set failed');
  }
};

export const cacheDel = async (key: string) => {
  try {
    const redis = getRedis();
    await redis.del(key);
  } catch (error) {
    logger.warn({ error, key }, 'Cache delete failed');
  }
};

export const cacheIncrBy = async (key: string, increment: number = 1) => {
  try {
    const redis = getRedis();
    return await redis.incrBy(key, increment);
  } catch (error) {
    logger.warn({ error, key }, 'Cache incr failed');
    return null;
  }
};

export const cacheGetRange = async (key: string) => {
  try {
    const redis = getRedis();
    const value = await redis.get(key);
    return value ? parseInt(value, 10) : 0;
  } catch (error) {
    logger.warn({ error, key }, 'Cache get range failed');
    return 0;
  }
};
