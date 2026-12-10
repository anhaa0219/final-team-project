import { describe, expect, it } from 'vitest';
import {
  CHAPTERS,
  chapterLevels,
  isLevelUnlocked,
  levelById,
  levelByNumber,
  nextLevel,
} from '@/lib/levels';

describe('levelById', () => {
  it('finds the first-chapter driving lessons by plain number', () => {
    expect(levelById('3')).toMatchObject({ kind: 'intro', number: 3, chapter: 0, position: 3 });
  });

  it('finds a test question level by its exam number', () => {
    const level = levelById('14.7');
    expect(level).toMatchObject({ id: '14.7', number: 14007, chapter: 14 });
    expect(level?.question?.id).toBe('q14.7');
    expect(['fork', 'situation']).toContain(level?.kind);
  });

  it.each(['0', '6', '-1', 'abc', '99.1', '14.7.1', '14.07', '', ' 3'])(
    'rejects the malformed id %j',
    (id) => {
      expect(levelById(id)).toBeNull();
    },
  );
});

describe('chapters', () => {
  it('starts with the general chapter and then follows the 24 test topics', () => {
    expect(CHAPTERS[0]).toEqual({ index: 0, title: 'Ерөнхий ойлголт' });
    expect(CHAPTERS).toHaveLength(25);
    expect(CHAPTERS[14].title).toBe('Уулзвар нэвтрэх');
  });

  it('has one level per bank question in each test chapter', () => {
    expect(chapterLevels(0)).toHaveLength(5);
    expect(chapterLevels(5)).toHaveLength(120);
    expect(chapterLevels(14)).toHaveLength(67);
    const total = CHAPTERS.slice(1).reduce((sum, c) => sum + chapterLevels(c.index).length, 0);
    expect(total).toBe(780);
  });

  it('numbers positions from 1 in test order', () => {
    expect(
      chapterLevels(14)
        .map((level) => level.position)
        .slice(0, 3),
    ).toEqual([1, 2, 3]);
    expect(chapterLevels(0)[0].kind).toBe('intro');
  });

  it('makes some 3D questions drivable situations', () => {
    const all = CHAPTERS.flatMap((c) => chapterLevels(c.index));
    expect(all.some((level) => level.kind === 'situation')).toBe(true);
  });
});

describe('unlocking and order', () => {
  it('opens the first level of a chapter and each next one after its predecessor', () => {
    const [first, second] = chapterLevels(14);
    expect(isLevelUnlocked(first, new Set())).toBe(true);
    expect(isLevelUnlocked(second, new Set())).toBe(false);
    expect(isLevelUnlocked(second, new Set([first.number]))).toBe(true);
  });

  it('has no next level at the end of a chapter', () => {
    expect(nextLevel(chapterLevels(0)[4])).toBeNull();
    expect(nextLevel(chapterLevels(14).at(-1)!)).toBeNull();
    expect(nextLevel(chapterLevels(14)[0])?.position).toBe(2);
  });

  it('finds a level from its saved progress number', () => {
    expect(levelByNumber(14007)?.id).toBe('14.7');
    expect(levelByNumber(2)?.id).toBe('2');
    expect(levelByNumber(6)).toBeNull();
  });
});
