import { describe, expect, it } from 'vitest';
import { buildChapters, parseChapter } from './mapData';

describe('buildChapters', () => {
  it('lists the intro and the 24 test chapters, each level open in order', () => {
    const chapters = buildChapters(new Set());
    expect(chapters).toHaveLength(25);
    expect(chapters[0].title).toBe('Ерөнхий ойлголт');
    expect(chapters[14].tiles.map((t) => t.state)).toEqual([
      'open',
      'locked',
      'locked',
      'locked',
      'locked',
    ]);
    expect(chapters[3].tiles).toHaveLength(5); // every chapter is built now
  });

  it('opens the next level once the one before is passed', () => {
    const chapters = buildChapters(new Set([14001]));
    expect(chapters[14].tiles.map((t) => t.state)).toEqual([
      'passed',
      'open',
      'locked',
      'locked',
      'locked',
    ]);
    expect(chapters[14].done).toBe(1);
    expect(chapters[14].tiles[1].id).toBe('14.2');
  });
});

describe('parseChapter', () => {
  it('reads ?chapter= and falls back to 0', () => {
    expect(parseChapter('14')).toBe(14);
    expect(parseChapter(undefined)).toBe(0);
    expect(parseChapter('99')).toBe(0);
    expect(parseChapter(['abc'])).toBe(0);
  });
});
