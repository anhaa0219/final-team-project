import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SIGNS } from '@/lib/questions/signCatalog';
import type { SignType } from '@/lib/questions/types';
import { signImageUrl } from './signImages';

const ALL = ['pedWarn', 'straightRight', 'straightLeft', ...Object.keys(SIGNS)] as SignType[];

describe('official sign pictures', () => {
  it('serves a sign from its own picture', () => {
    expect(signImageUrl('living')).toBe('/signs/living.png');
    expect(signImageUrl('pedWarn')).toBe('/signs/pedWarn.png');
  });

  it('paints other speed numbers on the "50" pictures', () => {
    expect(signImageUrl('speed20')).toBe('/signs/speed50.png');
    expect(signImageUrl('endSpeed40')).toBe('/signs/endSpeed50.png');
    expect(signImageUrl('minSpeed30')).toBe('/signs/minSpeed50.png');
  });

  it('keeps drawing a sign Commons has no picture for', () => {
    expect(signImageUrl('plateEnd')).toBeUndefined();
    expect(signImageUrl('endTown')).toBeUndefined();
  });

  it('has a file in public/signs for every picture it serves', () => {
    const urls = new Set(ALL.map(signImageUrl).filter((url) => url !== undefined));
    expect(urls.size).toBe(80);
    for (const url of urls) expect(existsSync(join(process.cwd(), 'public', url))).toBe(true);
  });
});
