import { describe, it, expect, vi } from 'vitest';
import { withTimeoutAndRetry } from '@/lib/resilience';

describe('PratibhaScan Resilience Utility', () => {
  it('retries idempotent read operations on transient network errors and succeeds', async () => {
    const fn = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error('Failed to fetch'))
      .mockResolvedValueOnce('ok');

    const result = await withTimeoutAndRetry(fn, {
      isIdempotent: true,
      maxRetries: 2,
      retryDelayMs: 5,
      timeoutMs: 1000,
    });

    expect(result).toBe('ok');
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('never retries non-idempotent mutations to prevent duplicate submissions', async () => {
    const fn = vi.fn<() => Promise<string>>().mockRejectedValue(new Error('Failed to fetch'));

    await expect(
      withTimeoutAndRetry(fn, { isIdempotent: false, maxRetries: 3, retryDelayMs: 5 })
    ).rejects.toThrow('Failed to fetch');

    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('rejects cleanly when operation exceeds timeoutMs', async () => {
    const slowFn = () => new Promise<string>((resolve) => setTimeout(() => resolve('late'), 200));

    await expect(
      withTimeoutAndRetry(slowFn, { timeoutMs: 25, isIdempotent: false })
    ).rejects.toThrow('Request timeout after 25ms');
  });
});
