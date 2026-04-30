import { logger } from './logger';

export interface RetryOptions {
  maxAttempts?: number;
  delayMs?: number;
  backoffMultiplier?: number;
  timeoutMs?: number;
  onRetry?: (attempt: number, error: Error) => void;
}

const DEFAULT_OPTIONS: Required<RetryOptions> = {
  maxAttempts: 3,
  delayMs: 1000,
  backoffMultiplier: 2,
  timeoutMs: 30000,
  onRetry: () => {},
};

export const retry = async <T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> => {
  const config = { ...DEFAULT_OPTIONS, ...options };
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= config.maxAttempts; attempt++) {
    try {
      return await Promise.race([
        fn(),
        new Promise<T>((_, reject) =>
          setTimeout(
            () => reject(new Error('Operation timeout')),
            config.timeoutMs
          )
        ),
      ]);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      if (attempt < config.maxAttempts) {
        const delayMs = config.delayMs * Math.pow(config.backoffMultiplier, attempt - 1);
        logger.warn(
          { attempt, maxAttempts: config.maxAttempts, delayMs, error: lastError.message },
          'Retrying operation'
        );
        config.onRetry(attempt, lastError);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }

  throw lastError;
};

export const retryWithFallback = async <T>(
  fn: () => Promise<T>,
  fallback: T,
  options: RetryOptions = {}
): Promise<T> => {
  try {
    return await retry(fn, options);
  } catch (error) {
    logger.error(
      { error, fallback: Boolean(fallback) },
      'All retries failed, using fallback'
    );
    return fallback;
  }
};
