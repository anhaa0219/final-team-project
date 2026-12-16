// Бүлэг 9 — Хөдөлгөөн эхлэх болон чиг өөрчлөх.
import type { SimLevel } from '../types';
import { AROUND } from './around';
import { BACK_INTO } from './backInto';
import { BLOCKED } from './blocked';
import { CORE } from './core';
import { HILLS } from './hills';
import { LANES } from './lanes';
import { MERGING } from './merging';
import { REVERSE } from './reverse';
import { STOPS } from './stops';
import { YARDS } from './yards';
import { TURN_BACK } from './turnBack';

export const CHAPTER_9: SimLevel[] = [
  ...CORE,
  ...LANES,
  ...STOPS,
  ...AROUND,
  ...REVERSE,
  ...YARDS,
  ...MERGING,
  ...HILLS,
  ...BLOCKED,
  ...TURN_BACK,
  ...BACK_INTO,
];
