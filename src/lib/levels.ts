// The simulation's level catalogue: the five "Ерөнхий ойлголт" lessons, then the driving levels of
// the 24 test chapters (same names and order as the tests), then the parking exercises.
import { z } from 'zod';
import { TOPICS } from '@/lib/questions/topics';
import { SIM_LEVELS } from '@/lib/simLevels';
import { PARKING_CHAPTER } from '@/lib/simLevels/parking';
import type { SimLevel } from '@/lib/simLevels/types';

export type Level = {
  id: string; // '3' or '14.2' — the URL segment
  number: number; // lesson_progress.lesson_number: 3 or 14002
  chapter: number; // 0 = Ерөнхий ойлголт, 1..24 = test chapters, 25 = Зогсоолд тавих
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
  { index: PARKING_CHAPTER, title: 'Зогсоолд тавих' },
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
const BY_QUESTION = new Map(
  ALL.flatMap((level) => (level.sim?.questions ?? []).map((id) => [id, level] as const)),
);
/** A test bank question id as it appears in URLs and `SimLevel.questions`: '9.39'. */
export const QuestionId = z.string().regex(/^\d{1,2}\.\d{1,3}$/);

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

/** The level that teaches a test question, by its bank id ('9.39'). */
export function levelForQuestion(questionId: string): Level | null {
  return BY_QUESTION.get(questionId) ?? null;
}

/** `?q=` from the URL as a bank id ('9.39'); anything else is null. */
export function parseQuestionId(raw: string | string[] | undefined): string | null {
  const parsed = QuestionId.safeParse(Array.isArray(raw) ? raw[0] : raw);
  return parsed.success ? parsed.data : null;
}

/**
 * Level 1 of every chapter is free and always open. Every other level needs full access (admin or
 * a paid month) and opens once the level before it is passed.
 */
export function isLevelUnlocked(
  level: Level,
  passed: ReadonlySet<number>,
  fullAccess: boolean,
): boolean {
  if (level.position === 1) return true;
  if (!fullAccess) return false;
  const previous = chapterLevels(level.chapter)[level.position - 2];
  return previous !== undefined && passed.has(previous.number);
}

/** Unlocked on the map, or (with full access only) opened from a test question this level teaches. */
export function canOpenLevel(
  level: Level,
  passed: ReadonlySet<number>,
  questionId: string | null,
  fullAccess: boolean,
): boolean {
  if (isLevelUnlocked(level, passed, fullAccess)) return true;
  if (!fullAccess) return false;
  return questionId !== null && (level.sim?.questions ?? []).includes(questionId);
}

/** Why a level will not open: it needs a payment, or the level before it first; null = it opens. */
export function lockReason(
  level: Level,
  passed: ReadonlySet<number>,
  questionId: string | null,
  fullAccess: boolean,
): 'payment' | 'progress' | null {
  if (canOpenLevel(level, passed, questionId, fullAccess)) return null;
  return fullAccess ? 'progress' : 'payment';
}

export function nextLevel(level: Level): Level | null {
  return chapterLevels(level.chapter)[level.position] ?? null;
}

/** Passed levels that still exist (rows saved for the removed lessons 6–800 are ignored). */
export function passedCount(passed: ReadonlySet<number>): number {
  return [...passed].filter((levelNumber) => BY_NUMBER.has(levelNumber)).length;
}
