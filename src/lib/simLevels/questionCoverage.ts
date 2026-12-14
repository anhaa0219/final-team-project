// Which test questions can be driven, and which of them still have no level.
// Lists are per chapter: question numbers, "28-33" is every number from 28 to 33.
// The rule for "drivable" and the full list: docs/design/question-levels.md (Хавсралт).

type ChapterLists = Record<number, string>;

const DRIVABLE_LISTS: ChapterLists = {
  1: '18',
  3: '3-5, 28, 29',
  4: '5, 7-10',
  5: '4, 12, 18, 23, 28-33, 35-44, 46-74, 76-79, 84, 86, 88-94, 99, 100, 103, 104, 109',
  6: '1-3, 5-8, 11-18, 20, 25, 26, 28, 32, 34, 35',
  7: '1-7, 9, 11, 12, 14, 15, 17, 18, 21-25, 27-39',
  8: '1, 3-8, 10, 12-23, 26, 29, 37',
  9: '2-5, 7, 9-47, 49-64, 66-74, 76, 78-80',
  10: '1, 2, 5, 6, 8, 9, 11, 12, 14-36, 38-47, 49-52, 55-57, 59, 60, 62-67, 71-73, 75, 78, 79',
  11: '1-3, 8, 13-16, 19, 20',
  12: '1-20',
  13: '1-11, 13-16, 18, 20, 31, 32, 34-46, 48-52, 55-63, 65-68, 70-73, 75-77, 79, 80',
  14: '1-11, 13-19, 21, 23-34, 36-40, 42-53, 55-68',
  15: '1-10',
  16: '1-14',
  17: '1-5, 8, 9',
  18: '1-3, 7, 9, 10',
  19: '4-7, 9, 10',
  21: '2',
  22: '17-19',
  24: '1',
};

// Drivable questions no level covers yet. Each level PR removes the ones it covers.
const PENDING_LISTS: ChapterLists = {
  3: '28, 29',
  4: '5, 7-10',
  5: '4, 32, 38, 48-50, 53, 55, 58, 65, 69-74, 86, 88-94, 99, 103, 109',
  6: '2, 6, 7, 13-18, 20, 28, 32',
  7: '12, 15, 17, 18',
  8: '3, 7, 8, 10, 12-21, 26, 37',
  9: '2-5, 7, 9-11, 13-30, 38, 41, 44, 50, 52, 54, 56-58, 60-62, 66, 70-74, 76, 78-80',
  10: '2, 8, 9, 11, 12, 14-17, 21-25, 27, 28, 44, 55-57, 62-67, 72, 75',
  11: '3, 13, 14',
  12: '1, 4, 5, 7, 9, 11, 13, 17-20',
  13: '1, 2, 5, 6, 8, 10, 11, 13-16, 18, 20, 40, 44-46, 48-52, 56, 58, 66, 70-73, 79',
  14: '6-10, 13, 16, 18, 24, 26, 28, 29, 34, 42, 44, 49-52, 56-68',
  15: '2, 7, 10',
  16: '14',
  17: '8, 9',
  18: '7',
  19: '4, 9',
};

function expandLists(lists: ChapterLists): string[] {
  return Object.entries(lists).flatMap(([chapter, list]) =>
    list.split(', ').flatMap((part) => {
      const [from, to = from] = part.split('-').map(Number);
      return Array.from({ length: to - from + 1 }, (_, i) => `${chapter}.${from + i}`);
    }),
  );
}

/** Test bank ids ('9.39') of every question a driver can act out in the simulation. */
export const DRIVABLE: readonly string[] = expandLists(DRIVABLE_LISTS);

/** Drivable questions that no level's `questions` names yet. */
export const PENDING: readonly string[] = expandLists(PENDING_LISTS);
