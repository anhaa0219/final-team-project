// What the level map shows: every chapter with its levels and whether each is passed, open or locked.
import { z } from 'zod';
import { CHAPTERS, chapterLevels, isLevelUnlocked, type Level } from '@/lib/levels';

export type TileState = 'passed' | 'open' | 'locked-progress' | 'locked-pay';
export type ChapterTile = { id: string; position: number; state: TileState };
export type MapChapter = { index: number; title: string; done: number; tiles: ChapterTile[] };

function tileState(level: Level, passed: ReadonlySet<number>, fullAccess: boolean): TileState {
  // Without full access every level after the first is a paid lock, even one passed before.
  if (!fullAccess && level.position > 1) return 'locked-pay';
  if (passed.has(level.number)) return 'passed';
  return isLevelUnlocked(level, passed, fullAccess) ? 'open' : 'locked-progress';
}

export function buildChapters(passed: ReadonlySet<number>, fullAccess: boolean): MapChapter[] {
  return CHAPTERS.map(({ index, title }) => {
    const levels = chapterLevels(index);
    const tiles = levels.map((level) => ({
      id: level.id,
      position: level.position,
      state: tileState(level, passed, fullAccess),
    }));
    const done = levels.filter((level) => passed.has(level.number)).length;
    return { index, title, done, tiles };
  });
}

const ChapterParam = z.coerce
  .number()
  .int()
  .min(0)
  .max(CHAPTERS.length - 1);

/** `?chapter=` from the URL; anything missing or wrong opens "Ерөнхий ойлголт". */
export function parseChapter(value: string | string[] | undefined): number {
  const parsed = ChapterParam.safeParse(Array.isArray(value) ? value[0] : value);
  return parsed.success ? parsed.data : 0;
}
