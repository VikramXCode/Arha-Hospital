import { retry, retryWithFallback } from '../../lib/retry';
import { logger } from '../../lib/logger';

jest.mock('../../lib/logger');

describe('Retry Utility', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('retry', () => {
    test('should succeed on first attempt', async () => {
      const fn = jest.fn().mockResolvedValue('success');

      const result = await retry(fn, { maxAttempts: 3 });

      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(1);
    });

    test('should retry on failure then succeed', async () => {
      const fn = jest
        .fn()
        .mockRejectedValueOnce(new Error('Fail 1'))
        .mockResolvedValue('success');

      const result = await retry(fn, { maxAttempts: 3, delayMs: 10 });

      expect(result).toBe('success');
      expect(fn).toHaveBeenCalledTimes(2);
    });

    test('should fail after max attempts', async () => {
      const fn = jest.fn().mockRejectedValue(new Error('Always fails'));

      await expect(retry(fn, { maxAttempts: 3, delayMs: 10 })).rejects.toThrow(
        'Always fails'
      );

      expect(fn).toHaveBeenCalledTimes(3);
    });

    test('should apply exponential backoff', async () => {
      const fn = jest
        .fn()
        .mockRejectedValueOnce(new Error('Fail'))
        .mockResolvedValue('success');

      const startTime = Date.now();
      await retry(fn, {
        maxAttempts: 2,
        delayMs: 10,
        backoffMultiplier: 2,
      });
      const duration = Date.now() - startTime;

      // Should have delayed at least 10ms (may be more due to execution time)
      expect(duration).toBeGreaterThanOrEqual(10);
    });

    test('should call onRetry callback', async () => {
      const onRetry = jest.fn();
      const fn = jest
        .fn()
        .mockRejectedValueOnce(new Error('Fail'))
        .mockResolvedValue('success');

      await retry(fn, { maxAttempts: 2, delayMs: 10, onRetry });

      expect(onRetry).toHaveBeenCalledWith(1, expect.any(Error));
    });

    test('should timeout if operation takes too long', async () => {
      const fn = jest.fn(
        () =>
          new Promise((resolve) => {
            setTimeout(() => resolve('success'), 5000);
          })
      );

      await expect(
        retry(fn, { maxAttempts: 1, timeoutMs: 100 })
      ).rejects.toThrow('Operation timeout');
    });
  });

  describe('retryWithFallback', () => {
    test('should return result on success', async () => {
      const fn = jest.fn().mockResolvedValue('success');

      const result = await retryWithFallback(fn, 'fallback', { maxAttempts: 1 });

      expect(result).toBe('success');
    });

    test('should return fallback on failure', async () => {
      const fn = jest.fn().mockRejectedValue(new Error('Fail'));

      const result = await retryWithFallback(fn, 'fallback', {
        maxAttempts: 1,
        delayMs: 10,
      });

      expect(result).toBe('fallback');
      expect(logger.error).toHaveBeenCalled();
    });

    test('should return fallback object', async () => {
      const fn = jest.fn().mockRejectedValue(new Error('Fail'));
      const fallbackData = { status: 'error', data: [] };

      const result = await retryWithFallback(fn, fallbackData, {
        maxAttempts: 1,
        delayMs: 10,
      });

      expect(result).toEqual(fallbackData);
    });
  });
});
