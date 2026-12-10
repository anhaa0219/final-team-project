// What the level map shows: every chapter with its levels and whether each is passed, open or locked.
import { z } from 'zod';
import { CHAPTERS, chapterLevels, isLevelUnlocked } from '@/lib/levels';

export type TileState = 'passed' | 'open' | 'locked';
export type ChapterTile = { id: string; position: number; state: TileState };
export type MapChapter = { index: number; title: string; done: number; tiles: ChapterTile[] };

export function buildChapters(passed: ReadonlySet<number>): MapChapter[] {
  return CHAPTERS.map(({ index, title }) => {
    const tiles = chapterLevels(index).map((level) => ({
      id: level.id,
      position: level.position,
      state: (passed.has(level.number)
        ? 'passed'
        : isLevelUnlocked(level, passed)
          ? 'open'
          : 'locked') satisfies TileState as TileState,
    }));
    return { index, title, done: tiles.filter((t) => t.state === 'passed').length, tiles };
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
