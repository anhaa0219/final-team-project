// A roundabout's ring as seen from a road user: is a point inside its box, and which way round the
// island does a movement go. Traffic always goes counter-clockwise (seen from above, north up);
// `againstRingPoints` is the wrong way, clockwise, for the ghost that makes that mistake.
import type { CrossTile, Dir } from '@/lib/simLevels/types';
import type { RoadMap } from './buildMap';
import {
  boxHalfOf,
  cellCentre,
  ISLAND_M,
  LANE_WIDTH,
  laneOffset,
  lanesOf,
  offsetPoint,
  opposite,
  type Point,
} from './geometry';

const ARM_ANGLE: Record<Dir, number> = { n: 0, e: Math.PI / 2, s: Math.PI, w: -Math.PI / 2 };
const ARC_STEPS = 16;
const TURN = 2 * Math.PI;

/** Clockwise round the island from the entry lane (`from` = travel direction in) to `exit`. */
export function againstRingPoints(
  tile: CrossTile,
  from: Dir,
  exit: Dir,
  lanes: { from: number; to: number },
): Point[] {
  const centre = cellCentre(tile.at);
  const half = boxHalfOf(tile);
  const width = lanesOf(tile);
  const [inOffset, outOffset] = [laneOffset(width, lanes.from), laneOffset(width, lanes.to)];
  const radius = ISLAND_M + LANE_WIDTH / 2;
  const at = (angle: number) => ({
    x: centre.x + radius * Math.sin(angle),
    z: centre.z - radius * Math.cos(angle),
  });
  const enter = ARM_ANGLE[opposite(from)] - Math.asin(Math.min(0.9, inOffset / radius));
  const leave = ARM_ANGLE[exit] + Math.asin(Math.min(0.9, outOffset / radius));
  const sweep = (((leave - enter) % TURN) + TURN) % TURN || TURN;
  const steps = Math.ceil((ARC_STEPS * sweep) / Math.PI);
  return [
    offsetPoint(centre, from, -half, inOffset),
    ...Array.from({ length: steps + 1 }, (_, i) => at(enter + (sweep * i) / steps)),
    offsetPoint(centre, exit, half, outOffset),
  ];
}

/** How a car at (x, z) heading `heading` goes round the island: + clockwise, - counter-clockwise
 *  (the sine of the angle between its heading and the line to the centre; 0 heading straight). */
export function ringTurn(tile: CrossTile, x: number, z: number, heading: number): number {
  const centre = cellCentre(tile.at);
  const [dx, dz] = [x - centre.x, z - centre.z];
  const distance = Math.hypot(dx, dz);
  if (distance < 0.1) return 0;
  return (dx * -Math.cos(heading) - dz * Math.sin(heading)) / distance;
}

/** A roundabout's central island (for the 3D model): its centre and radius, ground metres. */
export type RoundIsland = { x: number; z: number; radius: number };

/** Every roundabout island on the map; the ring lanes run just outside `radius`. */
export function roundIslands(map: RoadMap): RoundIsland[] {
  return map.tiles.flatMap((tile) =>
    tile.kind === 'cross' && tile.round ? [{ ...cellCentre(tile.at), radius: ISLAND_M }] : [],
  );
}
