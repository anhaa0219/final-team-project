// Бүлэг 14 — Уулзвар нэвтрэх.
import type { SimLevel } from '../types';
import { ARROWS } from './arrows';
import { CORE } from './core';
import { MAIN_ROAD } from './mainRoad';
import { PRIORITY } from './priority';

export const CHAPTER_14: SimLevel[] = [...CORE, ...PRIORITY, ...MAIN_ROAD, ...ARROWS];
