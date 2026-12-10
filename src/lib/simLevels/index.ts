// Every driving level of the simulation, chapter by chapter.
import { CHAPTER_7 } from './chapter07';
import { CHAPTER_10 } from './chapter10';
import { CHAPTER_11 } from './chapter11';
import { CHAPTER_14 } from './chapter14';
import { CHAPTER_15 } from './chapter15';
import type { SimLevel } from './types';

export const SIM_LEVELS: SimLevel[] = [
  ...CHAPTER_7,
  ...CHAPTER_10,
  ...CHAPTER_11,
  ...CHAPTER_14,
  ...CHAPTER_15,
];
