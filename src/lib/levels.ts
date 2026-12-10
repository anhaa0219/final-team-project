// Симуляцийн түвшний каталог: "Ерөнхий ойлголт"-ын 5 жолоодлого + тестийн 24 бүлгийн асуулт бүр.
import { BANK } from '@/lib/questions/bank';
import { pickPlayer } from '@/lib/questions/player';
import { TOPICS } from '@/lib/questions/topics';
import type { Question } from '@/lib/questions/types';

export type LevelKind = 'intro' | 'fork' | 'situation';

export type Level = {
  id: string; // '3' эсвэл '14.7' — URL дахь хэсэг
  number: number; // lesson_progress.lesson_number: 3 эсвэл 14007
  chapter: number; // 0 = Ерөнхий ойлголт, 1..24 = тестийн сэдэв
  position: number; // бүлэг доторх 1-ээс эхэлсэн дараалал
  kind: LevelKind;
  question?: Question;
};

export const INTRO_LEVELS = 5;
const NUMBER_PER_CHAPTER = 1000;

export const CHAPTERS: { index: number; title: string }[] = [
  { index: 0, title: 'Ерөнхий ойлголт' },
  ...TOPICS.map((topic) => ({ index: topic.id, title: topic.title })),
];

const INTRO: Level[] = Array.from({ length: INTRO_LEVELS }, (_, i) => ({
  id: String(i + 1),
  number: i + 1,
  chapter: 0,
  position: i + 1,
  kind: 'intro',
}));

function questionLevel(question: Question, position: number): Level | null {
  const match = /^q(\d+)\.(\d+)$/.exec(question.id);
  if (!match) return null;
  const chapter = Number(match[1]);
  return {
    id: `${match[1]}.${match[2]}`,
    number: chapter * NUMBER_PER_CHAPTER + Number(match[2]),
    chapter,
    position,
    kind: pickPlayer(question) ? 'situation' : 'fork',
    question,
  };
}

const BY_CHAPTER: Level[][] = CHAPTERS.map((chapter) => {
  if (chapter.index === 0) return INTRO;
  return BANK.filter((question) => question.topic === chapter.index).flatMap((question, i) => {
    const level = questionLevel(question, i + 1);
    return level ? [level] : [];
  });
});

const BY_ID = new Map(BY_CHAPTER.flat().map((level) => [level.id, level]));
const BY_NUMBER = new Map(BY_CHAPTER.flat().map((level) => [level.number, level]));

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
