import { describe, expect, it } from 'vitest';
import { pickRandom } from './pickRandom';

const numbers = Array.from({ length: 800 }, (_, i) => i);

describe('pickRandom', () => {
  it('picks the asked count with no repeats', () => {
    for (let round = 0; round < 50; round++) {
      const picked = pickRandom(numbers, 20);
      expect(picked).toHaveLength(20);
      expect(new Set(picked).size).toBe(20);
      picked.forEach((value) => expect(numbers).toContain(value));
    }
  });

  it('does not change the source list', () => {
    const source = [1, 2, 3, 4, 5];
    pickRandom(source, 3);
    expect(source).toEqual([1, 2, 3, 4, 5]);
  });

  it('returns everything when asked for more than there is', () => {
    expect(pickRandom([1, 2, 3], 20).sort()).toEqual([1, 2, 3]);
  });

  it('follows the given random source', () => {
    expect(pickRandom([1, 2, 3, 4], 2, () => 0)).toEqual([1, 2]);
    expect(pickRandom([1, 2, 3, 4], 2, () => 0.999)).toEqual([4, 1]);
  });
});
