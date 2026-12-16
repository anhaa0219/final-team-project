// Overpasses: another road crosses over the middle of a road tile on a bridge deck (no stopping
// under it). The deck and its abutments keep buildings away.
import type { Axis } from '@/lib/simLevels/types';
import type { Rect, RoadMap } from './buildMap';
import { cellCentre, roadEdge, type Point } from './geometry';

export const DECK_DEPTH_M = 10; // along the road below
export const DECK_REACH_M = 22; // past the road edge on each side, out to the abutments
const CLEAR_M = 10; // no building this close to the deck

export type Overpass = {
  axis: Axis; // of the road below
  centre: Point;
  halfWidth: number; // the road below, from its axis to its outer edge
  area: Rect;
};

export function overpassesOf(map: RoadMap): Overpass[] {
  return map.tiles.flatMap((tile) => {
    if (tile.kind !== 'road' || !tile.overpass) return [];
    const centre = cellCentre(tile.at);
    const halfWidth = roadEdge(tile);
    const across = halfWidth + DECK_REACH_M;
    const along = DECK_DEPTH_M / 2 + CLEAR_M;
    const [ax, az] = tile.axis === 'ns' ? [across, along] : [along, across];
    const area = {
      minX: centre.x - ax,
      maxX: centre.x + ax,
      minZ: centre.z - az,
      maxZ: centre.z + az,
    };
    return [{ axis: tile.axis, centre, halfWidth, area }];
  });
}
