import type { SimLevel } from '../types';
import { BENDS } from './bends';
import { CORE } from './core';
import { SIDES } from './sides';
import { STOP_BANS } from './stopBans';
import { STOP_PLACES } from './stopPlaces';
import { ZONES } from './zones';

export const CHAPTER_13: SimLevel[] = [
  ...CORE,
  ...ZONES,
  ...SIDES,
  ...STOP_BANS,
  ...STOP_PLACES,
  ...BENDS,
];
