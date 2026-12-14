import { describe, expect, it } from 'vitest';
import {
  canOpenLevel,
  CHAPTERS,
  chapterLevels,
  isLevelUnlocked,
  levelById,
  levelByNumber,
  levelForQuestion,
  nextLevel,
  parseQuestionId,
  passedCount,
  TOTAL_LEVELS,
} from '@/lib/levels';
import { SIM_LEVELS } from '@/lib/simLevels';

describe('chapters', () => {
  it('are the general chapter and then the 24 test chapters, in the same order', () => {
    expect(CHAPTERS).toHaveLength(25);
    expect(CHAPTERS[0].title).toBe('Ерөнхий ойлголт');
    expect(CHAPTERS[14].title).toBe('Уулзвар нэвтрэх');
  });

  it('hold the five kept lessons and at least five driving levels per chapter', () => {
    expect(chapterLevels(0).map((l) => l.id)).toEqual(['1', '2', '3', '4', '5']);
    const first5 = (chapter: number) =>
      chapterLevels(chapter)
        .slice(0, 5)
        .map((l) => l.id);
    expect(first5(14)).toEqual(['14.1', '14.2', '14.3', '14.4', '14.5']);
    expect(first5(7)).toEqual(['7.1', '7.2', '7.3', '7.4', '7.5']);
    for (const { index } of CHAPTERS.slice(1)) {
      expect(chapterLevels(index).length).toBeGreaterThanOrEqual(5);
    }
    expect(TOTAL_LEVELS).toBe(5 + SIM_LEVELS.length);
  });

  it('keeps every lesson number unique and inside its chapter', () => {
    const numbers = CHAPTERS.flatMap(({ index }) => chapterLevels(index).map((l) => l.number));
    expect(new Set(numbers).size).toBe(numbers.length);
    for (const level of SIM_LEVELS) expect(level.position).toBeLessThan(1000);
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
    expect(levelById('14.0')).toBeNull();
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
    expect(passedCount(new Set([1, 2, 6, 400, 14001, 14000]))).toBe(3);
  });
});

describe('test questions', () => {
  it('finds the level that teaches a test question', () => {
    for (const level of SIM_LEVELS) {
      for (const id of level.questions ?? []) expect(levelForQuestion(id)?.id).toBe(level.id);
    }
    expect(levelForQuestion('99.1')).toBeNull();
    expect(levelForQuestion('q9.39')).toBeNull();
  });

  it('reads ?q= only in the bank id form', () => {
    expect(parseQuestionId('9.39')).toBe('9.39');
    expect(parseQuestionId(['9.39', '1.1'])).toBe('9.39');
    for (const bad of ['abc', '9', '9.39.1', 'q9.39', '', undefined]) {
      expect(parseQuestionId(bad)).toBeNull();
    }
  });

  it('opens a locked level only for a question it teaches', () => {
    const [first, , third] = chapterLevels(14);
    const teaching = { ...third, sim: { ...third.sim!, questions: ['14.11'] } };
    expect(canOpenLevel(third, new Set(), null)).toBe(false);
    expect(canOpenLevel(teaching, new Set(), '14.11')).toBe(true);
    expect(canOpenLevel(teaching, new Set(), '14.12')).toBe(false);
    expect(canOpenLevel(first, new Set(), null)).toBe(true);
    expect(canOpenLevel(third, new Set([chapterLevels(14)[1].number]), null)).toBe(true);
  });
});
