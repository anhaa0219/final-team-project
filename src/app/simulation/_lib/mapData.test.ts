import { describe, expect, it } from 'vitest';
import { buildChapters, parseChapter } from './mapData';

describe('buildChapters', () => {
  it('lists the intro and the 24 test chapters, each level open in order', () => {
    const chapters = buildChapters(new Set());
    expect(chapters).toHaveLength(25);
    expect(chapters[0].title).toBe('Ерөнхий ойлголт');
    const [first, ...rest] = chapters[14].tiles.map((t) => t.state);
    expect(first).toBe('open');
    expect(rest.length).toBeGreaterThanOrEqual(4);
    expect(rest.every((state) => state === 'locked')).toBe(true);
    expect(chapters[3].tiles.length).toBeGreaterThanOrEqual(5); // every chapter is built now
  });

  it('opens the next level once the one before is passed', () => {
    const chapters = buildChapters(new Set([14001]));
    const [first, second, ...rest] = chapters[14].tiles.map((t) => t.state);
    expect([first, second]).toEqual(['passed', 'open']);
    expect(rest.every((state) => state === 'locked')).toBe(true);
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
