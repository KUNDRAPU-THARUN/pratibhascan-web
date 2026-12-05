export interface ResilienceOptions {
  timeoutMs?: number;
  maxRetries?: number;
  retryDelayMs?: number;
  /** Only idempotent read operations should set this to true; mutations must never auto-retry. */
  isIdempotent?: boolean;
}

function isTransientError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message.toLowerCase() : String(error ?? '').toLowerCase();
  return (
    msg.includes('network') ||
    msg.includes('failed to fetch') ||
    msg.includes('timeout') ||
    msg.includes('503') ||
    msg.includes('504')
  );
}

/**
 * Executes an async operation with a strict timeout and bounded retries for idempotent reads.
 */
export async function withTimeoutAndRetry<T>(
  operation: () => Promise<T>,
  options: ResilienceOptions = {}
): Promise<T> {
  const {
    timeoutMs = 12000,
    maxRetries = 2,
    retryDelayMs = 250,
    isIdempotent = false,
  } = options;

  const allowedAttempts = isIdempotent ? Math.max(1, maxRetries + 1) : 1;
  let lastError: unknown;

  for (let attempt = 1; attempt <= allowedAttempts; attempt++) {
    let timerId: ReturnType<typeof setTimeout> | undefined;
    try {
      const timeoutPromise = new Promise<never>((_, reject) => {
        timerId = setTimeout(() => {
          reject(new Error(`Request timeout after ${timeoutMs}ms`));
        }, timeoutMs);
      });

      const result = await Promise.race([operation(), timeoutPromise]);
      if (timerId !== undefined) clearTimeout(timerId);
      return result;
    } catch (err) {
      if (timerId !== undefined) clearTimeout(timerId);
      lastError = err;

      if (!isIdempotent || attempt >= allowedAttempts || !isTransientError(err)) {
        throw err;
      }

      await new Promise((resolve) => setTimeout(resolve, retryDelayMs * attempt));
    }
  }

  throw lastError;
}
