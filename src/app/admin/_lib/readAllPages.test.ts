import { describe, expect, it } from 'vitest';
import { readAllPages } from './readAllPages';

const people = (count: number) => Array.from({ length: count }, (_, i) => ({ id: `user_${i}` }));

/** A list service like Clerk's: up to `size` items after the given id. */
function service(items: { id: string }[], size: number) {
  const calls: (string | undefined)[] = [];
  const readPage = async (after?: string) => {
    calls.push(after);
    const start = after ? items.findIndex((item) => item.id === after) + 1 : 0;
    return items.slice(start, start + size);
  };
  return { calls, readPage };
}

describe('readAllPages', () => {
  it('reads everyone, in order and once each, past the first page', async () => {
    const everyone = people(1203);
    const { calls, readPage } = service(everyone, 500);
    expect(await readAllPages(readPage, 500)).toEqual(everyone);
    expect(calls).toEqual([undefined, 'user_499', 'user_999']);
  });

  it('copes with nobody, one short page and exactly full pages', async () => {
    for (const count of [0, 3, 500, 1000]) {
      expect(await readAllPages(service(people(count), 500).readPage, 500)).toHaveLength(count);
    }
  });

  it('fails instead of looping forever when the service repeats a page', async () => {
    await expect(readAllPages(async () => people(5), 5)).rejects.toThrow('same page');
  });

  it('passes a failure on, so a half list is never shown as everyone', async () => {
    const readPage = async (after?: string) => {
      if (after) throw new Error('down');
      return people(5);
    };
    await expect(readAllPages(readPage, 5)).rejects.toThrow('down');
  });
});
