// Bridges and tunnels: road tiles that carry a structure. The river beside a bridge and the hill
// round a tunnel keep buildings away.
import type { Axis, RoadTile } from '@/lib/simLevels/types';
import type { Rect, RoadMap } from './buildMap';
import { cellCentre, LANE_WIDTH, lanesOf, TILE } from './geometry';
import { overpassesOf } from './overpasses';

export const RIVER_REACH_M = 70; // the river runs this far either side of the road
export const TUNNEL_SIDE_M = 4; // wall and pavement beyond the asphalt
const HILL_M = 14; // earth over the tunnel either side

export type Structure = {
  kind: 'bridge' | 'tunnel';
  axis: Axis;
  centre: { x: number; z: number };
  halfWidth: number; // asphalt, from the centre line
  area: Rect; // the river (bridge) or the hill (tunnel)
};

function areaOf(tile: RoadTile, halfWidth: number): Rect {
  const { x, z } = cellCentre(tile.at);
  const across = tile.feature === 'bridge' ? RIVER_REACH_M : halfWidth + TUNNEL_SIDE_M + HILL_M;
  const [ax, az] = tile.axis === 'ns' ? [across, TILE / 2] : [TILE / 2, across];
  return { minX: x - ax, maxX: x + ax, minZ: z - az, maxZ: z + az };
}

export function structuresOf(map: RoadMap): Structure[] {
  return map.tiles.flatMap((tile) => {
    if (tile.kind !== 'road' || !tile.feature) return [];
    const halfWidth = lanesOf(tile) * LANE_WIDTH;
    return [
      {
        kind: tile.feature,
        axis: tile.axis,
        centre: cellCentre(tile.at),
        halfWidth,
        area: areaOf(tile, halfWidth),
      },
    ];
  });
}

/** Is this point on a river, a tunnel hill or by an overpass (no buildings there)? */
export function inStructure(map: RoadMap, p: { x: number; z: number }): boolean {
  return [...structuresOf(map), ...overpassesOf(map)].some(
    ({ area }) => p.x >= area.minX && p.x <= area.maxX && p.z >= area.minZ && p.z <= area.maxZ,
  );
}
