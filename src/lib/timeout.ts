/** Longest a page waits for one Clerk call (they normally take well under a second). */
export const CLERK_TIMEOUT_MS = 5000;

/** A call to an outside service (Clerk, the database) that did not answer in time. */
export class TimeoutError extends Error {
  constructor(label: string, ms: number) {
    super(`${label} did not answer within ${ms} ms`);
    this.name = 'TimeoutError';
  }
}

/**
 * Waits for `work` at most `ms`, then rejects with a TimeoutError named after `label`. A service
 * that never answers must not hold a page on "Ачаалж байна…" until the platform kills it (300 s):
 * callers catch the error, log it and show their fallback instead.
 */
export function withTimeout<T>(work: PromiseLike<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const expired = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new TimeoutError(label, ms)), ms);
  });
  return Promise.race([work, expired]).finally(() => clearTimeout(timer));
}
