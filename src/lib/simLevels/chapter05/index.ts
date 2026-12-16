// Бүлэг 5 — Замын тэмдэг: тэмдгийг уншаад түүний дагуу жолоодох.
import type { SimLevel } from '../types';
import { CORE } from './core';
import { DEAD_END } from './deadEnd';
import { DIRECTIONS } from './directions';
import { DRIVEWAYS } from './driveways';
import { JUNCTION_SIGNS } from './junctionSigns';
import { LANE_SIGNS } from './lanes';
import { OBSTACLES } from './obstacles';
import { ONE_WAY } from './oneWay';
import { ZONE_PLATE } from './zonePlate';

export const CHAPTER_5: SimLevel[] = [
  ...CORE,
  ...DIRECTIONS,
  ...ONE_WAY,
  ...LANE_SIGNS,
  ...OBSTACLES,
  ...DEAD_END,
  ...DRIVEWAYS,
  ...JUNCTION_SIGNS,
  ...ZONE_PLATE,
];
