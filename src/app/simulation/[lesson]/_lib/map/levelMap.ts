// The one map a level is drawn, driven and judged on: its tiles plus the automatic zebras and the
// signs its traffic and red stretches call for (bus stops, no stopping).
import type { SimLevel } from '@/lib/simLevels/types';
import { autoCrosswalkCells } from './autoCrosswalks';
import { buildMap, type RoadMap } from './buildMap';
import { busStopSigns } from './busStops';
import { stopZoneSigns } from './stopZones';

export function buildLevelMap(level: SimLevel): RoadMap {
  const options = { hasLight: level.light !== undefined };
  const base = buildMap(level.tiles, level.limitKmh, options);
  const { parking } = level;
  const extraCrosswalks = autoCrosswalkCells(level, base);
  const extraSigns = busStopSigns(level, base);
  const signed = buildMap(level.tiles, level.limitKmh, { ...options, extraCrosswalks, extraSigns });
  // The stretch signs keep clear of every other post, the extra zebras' and bus stops' included.
  const map = { ...signed, extraSpots: stopZoneSigns(level, signed) };
  return parking ? { ...map, asphalt: [...map.asphalt, ...parking.asphalt], parking } : map;
}
