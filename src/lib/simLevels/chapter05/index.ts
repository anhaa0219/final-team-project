// Бүлэг 5 — Замын тэмдэг: тэмдгийг уншаад түүний дагуу жолоодох.
import type { SimLevel } from '../types';
import { CORE } from './core';
import { DIRECTIONS } from './directions';

export const CHAPTER_5: SimLevel[] = [...CORE, ...DIRECTIONS];
