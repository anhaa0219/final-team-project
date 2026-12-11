// The one map a level is drawn, driven and judged on: its tiles plus the automatic zebras.
import type { SimLevel } from '@/lib/simLevels/types';
import { autoCrosswalkCells } from './autoCrosswalks';
import { buildMap, type RoadMap } from './buildMap';

export function buildLevelMap(level: SimLevel): RoadMap {
  const options = { hasLight: level.light !== undefined };
  const base = buildMap(level.tiles, level.limitKmh, options);
  const extraCrosswalks = autoCrosswalkCells(level, base);
  return buildMap(level.tiles, level.limitKmh, { ...options, extraCrosswalks });
}
