// Бүлэг 10 — Тээврийн хэрэгсэл байрлан явах.
import type { SimLevel } from '../types';
import { BENDS } from './bends';
import { CORE } from './core';
import { JAM } from './jam';
import { MIDDLE } from './middle';
import { ROAD_USE } from './roadUse';
import { YARDS } from './yards';

export const CHAPTER_10: SimLevel[] = [...CORE, ...MIDDLE, ...ROAD_USE, ...YARDS, ...BENDS, ...JAM];
