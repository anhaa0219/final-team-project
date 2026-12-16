// Бүлэг 14 — Уулзвар нэвтрэх.
import type { SimLevel } from '../types';
import { ARROWS } from './arrows';
import { ARROW_YIELD } from './arrowYield';
import { CORE } from './core';
import { JAMS } from './jams';
import { MAIN_ROAD } from './mainRoad';
import { MAIN_TURNS } from './mainTurns';
import { PRIORITY } from './priority';
import { SURFACES } from './surfaces';

export const CHAPTER_14: SimLevel[] = [
  ...CORE,
  ...PRIORITY,
  ...MAIN_ROAD,
  ...ARROWS,
  ...MAIN_TURNS,
  ...JAMS,
  ...SURFACES,
  ...ARROW_YIELD,
];
