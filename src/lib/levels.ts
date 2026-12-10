// The simulation's level catalogue: the five "Ерөнхий ойлголт" lessons, then the driving levels of
// the 24 test chapters (same names and order as the tests).
import { TOPICS } from '@/lib/questions/topics';
import { SIM_LEVELS } from '@/lib/simLevels';
import type { SimLevel } from '@/lib/simLevels/types';

export type Level = {
  id: string; // '3' or '14.2' — the URL segment
  number: number; // lesson_progress.lesson_number: 3 or 14002
  chapter: number; // 0 = Ерөнхий ойлголт, 1..24 = test chapters
  position: number; // 1-based within the chapter
  title: string;
  kind: 'intro' | 'drive';
  sim?: SimLevel;
};

const NUMBER_PER_CHAPTER = 1000;
const INTRO_TITLES = [
  'Хурдны хязгаар',
  '"Зогс" тэмдэг',
  'Гэрлэн дохио',
  'Явган хүний гарц',
  'Эсрэг урсгал',
];

export const CHAPTERS: { index: number; title: string }[] = [
  { index: 0, title: 'Ерөнхий ойлголт' },
  ...TOPICS.map((topic) => ({ index: topic.id, title: topic.title })),
];

const INTRO: Level[] = INTRO_TITLES.map((title, i) => ({
  id: String(i + 1),
  number: i + 1,
  chapter: 0,
  position: i + 1,
  title,
  kind: 'intro',
}));

const BY_CHAPTER: Level[][] = CHAPTERS.map(({ index }) => {
  if (index === 0) return INTRO;
  return SIM_LEVELS.filter((sim) => sim.chapter === index)
    .sort((a, b) => a.position - b.position)
    .map((sim) => ({
      id: sim.id,
      number: sim.chapter * NUMBER_PER_CHAPTER + sim.position,
      chapter: sim.chapter,
      position: sim.position,
      title: sim.title,
      kind: 'drive' as const,
      sim,
    }));
});

const ALL = BY_CHAPTER.flat();
const BY_ID = new Map(ALL.map((level) => [level.id, level]));
const BY_NUMBER = new Map(ALL.map((level) => [level.number, level]));

export const TOTAL_LEVELS = ALL.length;

export function chapterLevels(chapter: number): Level[] {
  return BY_CHAPTER[chapter] ?? [];
}

export function levelById(id: string): Level | null {
  return BY_ID.get(id) ?? null;
}

export function levelByNumber(levelNumber: number): Level | null {
  return BY_NUMBER.get(levelNumber) ?? null;
}

/** First level of every chapter is open; any other opens once the level before it is passed. */
export function isLevelUnlocked(level: Level, passed: ReadonlySet<number>): boolean {
  if (level.position === 1) return true;
  const previous = chapterLevels(level.chapter)[level.position - 2];
  return previous !== undefined && passed.has(previous.number);
}

export function nextLevel(level: Level): Level | null {
  return chapterLevels(level.chapter)[level.position] ?? null;
}

/** Passed levels that still exist (rows saved for the removed lessons 6–800 are ignored). */
export function passedCount(passed: ReadonlySet<number>): number {
  return [...passed].filter((levelNumber) => BY_NUMBER.has(levelNumber)).length;
}
