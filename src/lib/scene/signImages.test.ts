import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { QUESTIONS } from '@/lib/questions/questions';
import { signImageUrl } from '@/lib/scene/signImages';

const shown = new Set(
  QUESTIONS.flatMap(({ gallery = [], signs = [] }) => [...gallery, ...signs]).flatMap(
    ({ type, below }) => (below ? [type, below] : [type]),
  ),
);

describe('official sign pictures', () => {
  it.each([...shown])('%s in the tests has its picture in public/signs', (type) => {
    const url = signImageUrl(type);
    expect(url).toBeDefined();
    expect(existsSync(`public${url}`)).toBe(true);
  });
});
