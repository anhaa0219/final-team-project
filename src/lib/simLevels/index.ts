// Every driving level of the simulation, chapter by chapter.
import { CHAPTER_1 } from './chapter01';
import { CHAPTER_2 } from './chapter02';
import { CHAPTER_3 } from './chapter03';
import { CHAPTER_5 } from './chapter05';
import { CHAPTER_6 } from './chapter06';
import { CHAPTER_7 } from './chapter07';
import { CHAPTER_8 } from './chapter08';
import { CHAPTER_9 } from './chapter09';
import { CHAPTER_10 } from './chapter10';
import { CHAPTER_11 } from './chapter11';
import { CHAPTER_12 } from './chapter12';
import { CHAPTER_14 } from './chapter14';
import { CHAPTER_15 } from './chapter15';
import { CHAPTER_18 } from './chapter18';
import { CHAPTER_19 } from './chapter19';
import { CHAPTER_23 } from './chapter23';
import type { SimLevel } from './types';

export const SIM_LEVELS: SimLevel[] = [
  ...CHAPTER_1,
  ...CHAPTER_2,
  ...CHAPTER_3,
  ...CHAPTER_5,
  ...CHAPTER_6,
  ...CHAPTER_7,
  ...CHAPTER_8,
  ...CHAPTER_9,
  ...CHAPTER_10,
  ...CHAPTER_11,
  ...CHAPTER_12,
  ...CHAPTER_14,
  ...CHAPTER_15,
  ...CHAPTER_18,
  ...CHAPTER_19,
  ...CHAPTER_23,
];
