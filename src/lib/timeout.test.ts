import { afterEach, describe, expect, it, vi } from 'vitest';
import { TimeoutError, withTimeout } from './timeout';

const never = new Promise<never>(() => undefined);

/** Like a drizzle query builder: nothing runs until something awaits it. */
class LazyQuery implements PromiseLike<string> {
  runs = 0;
  then<Done = string, Failed = never>(
    onDone?: ((value: string) => Done | PromiseLike<Done>) | null,
    onFailed?: ((reason: unknown) => Failed | PromiseLike<Failed>) | null,
  ): PromiseLike<Done | Failed> {
    this.runs++;
    return Promise.resolve('rows').then(onDone, onFailed);
  }
}

describe('withTimeout', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('gives back the answer when the call finishes in time', async () => {
    expect(await withTimeout(Promise.resolve(42), 1000, 'quick call')).toBe(42);
  });

  it('gives up with a TimeoutError naming the call when it never answers', async () => {
    vi.useFakeTimers();
    const outcome = expect(withTimeout(never, 5000, 'Clerk currentUser')).rejects.toThrow(
      new TimeoutError('Clerk currentUser', 5000),
    );
    await vi.advanceTimersByTimeAsync(5000);
    await outcome;
    expect(new TimeoutError('Clerk currentUser', 5000).message).toBe(
      'Clerk currentUser did not answer within 5000 ms',
    );
  });

  it("passes the call's own error through unchanged", async () => {
    const failure = new Error('database down');
    await expect(withTimeout(Promise.reject(failure), 1000, 'query')).rejects.toBe(failure);
  });

  it('runs lazy query builders, which only start when awaited', async () => {
    const query = new LazyQuery();
    expect(await withTimeout(query, 1000, 'drizzle query')).toBe('rows');
    expect(query.runs).toBe(1);
  });

  it('leaves no timer running once the call has finished', async () => {
    vi.useFakeTimers();
    await withTimeout(Promise.resolve('done'), 5000, 'query');
    expect(vi.getTimerCount()).toBe(0);
  });
});
