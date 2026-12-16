// Бүлэг 12 — Гүйцэж түрүүлэх ба гүйцэх.
import type { SimLevel } from '../types';
import { BENDS } from './bends';
import { CORE } from './core';
import { COURTESY } from './courtesy';

export const CHAPTER_12: SimLevel[] = [...CORE, ...BENDS, ...COURTESY];
