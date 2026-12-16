// Towing, yellow-beacon vehicles, police and convoys, hazard lights and turn signals. The levels
// belong to chapters 3, 4, 5, 8 and 11 (`chapter` on each); the level list sorts them in.
import type { SimLevel } from '../types';
import { LIGHT_LEVELS } from './lights';
import { PRIORITY_LEVELS } from './priority';
import { TOWING_LEVELS } from './towing';

export const TOWING_SIGNAL_LEVELS: SimLevel[] = [
  ...PRIORITY_LEVELS,
  ...TOWING_LEVELS,
  ...LIGHT_LEVELS,
];
