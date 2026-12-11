import { describe, expect, it } from 'vitest';
import {
  CHAPTERS,
  chapterLevels,
  isLevelUnlocked,
  levelById,
  levelByNumber,
  nextLevel,
  passedCount,
  TOTAL_LEVELS,
} from '@/lib/levels';

describe('chapters', () => {
  it('are the general chapter and then the 24 test chapters, in the same order', () => {
    expect(CHAPTERS).toHaveLength(25);
    expect(CHAPTERS[0].title).toBe('Ерөнхий ойлголт');
    expect(CHAPTERS[14].title).toBe('Уулзвар нэвтрэх');
  });

  it('hold the five kept lessons and five driving levels per chapter', () => {
    expect(chapterLevels(0).map((l) => l.id)).toEqual(['1', '2', '3', '4', '5']);
    expect(chapterLevels(14).map((l) => l.id)).toEqual(['14.1', '14.2', '14.3', '14.4', '14.5']);
    expect(chapterLevels(3)).toHaveLength(5);
    expect(TOTAL_LEVELS).toBe(125); // 5 lessons + 24 chapters × 5 levels
    expect(chapterLevels(7).map((level) => level.id)).toEqual(['7.1', '7.2', '7.3', '7.4', '7.5']);
  });
});

describe('levelById', () => {
  it('finds intro lessons by plain number and drives by chapter.position', () => {
    expect(levelById('3')).toMatchObject({ kind: 'intro', number: 3, chapter: 0, position: 3 });
    expect(levelById('14.2')).toMatchObject({
      kind: 'drive',
      number: 14002,
      chapter: 14,
      position: 2,
    });
    expect(levelById('14.2')?.sim?.id).toBe('14.2');
  });

  it('knows nothing of removed lessons or unknown ids', () => {
    expect(levelById('6')).toBeNull();
    expect(levelById('14.9')).toBeNull();
    expect(levelById('abc')).toBeNull();
    expect(levelByNumber(14002)?.id).toBe('14.2');
  });
});

describe('unlocking', () => {
  it('opens the first level of a chapter and the next one once passed', () => {
    const [first, second] = chapterLevels(15);
    expect(isLevelUnlocked(first, new Set())).toBe(true);
    expect(isLevelUnlocked(second, new Set())).toBe(false);
    expect(isLevelUnlocked(second, new Set([first.number]))).toBe(true);
    expect(nextLevel(first)?.id).toBe(second.id);
    expect(nextLevel(chapterLevels(15).at(-1)!)).toBeNull();
  });

  it('counts only passed levels that still exist', () => {
    expect(passedCount(new Set([1, 2, 6, 400, 14001, 14007]))).toBe(3);
  });
});
