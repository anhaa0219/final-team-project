// Where signs and traffic-light posts stand: on the right-hand pavement, facing the traffic.
import type { Axis, Dir } from '@/lib/simLevels/types';
import type { Face, SignType } from '@/lib/questions/types';
import type { RoadMap } from './buildMap';
import {
  boxHalf,
  cellCentre,
  CROSSWALK_DEPTH,
  LANE_WIDTH,
  lanesOf,
  offsetPoint,
  opposite,
  TILE,
} from './geometry';

export type SignSpot = { type: SignType; x: number; z: number; face: Face };
export type LightPost = {
  crossId: string;
  dir: Dir;
  x: number;
  z: number;
  face: Face;
  near: boolean;
};
export type WalkerPost = {
  crosswalkId: string;
  crossId: string;
  axis: Axis;
  walks: Dir; // walkers heading this way read it
  x: number;
  z: number;
  face: Face;
};

const FACE_OF: Record<Dir, Face> = { n: 'north', e: 'east', s: 'south', w: 'west' };
const KERB_M = 1.3;

/** The face of a sign read by traffic travelling `dir` (it looks back at them). */
export function faceTowards(dir: Dir): Face {
  return FACE_OF[opposite(dir)];
}

export function signSpots(map: RoadMap): SignSpot[] {
  return map.tiles.flatMap((tile) => {
    const centre = cellCentre(tile.at);
    const lanes = lanesOf(tile);
    const ahead =
      tile.kind === 'cross'
        ? -(boxHalf(lanes) + (tile.crosswalks ? CROSSWALK_DEPTH : 0) + 6)
        : -TILE / 2 + 4;
    return (tile.signs ?? []).map((sign, i) => {
      const spot = offsetPoint(centre, sign.dir, ahead + i * 1.2, lanes * LANE_WIDTH + KERB_M);
      return { type: sign.type, ...spot, face: faceTowards(sign.dir) };
    });
  });
}

export function lightPosts(map: RoadMap): LightPost[] {
  return map.stopLines.flatMap((line) => {
    const tile = map.tiles.find(
      (t) => t.kind === 'cross' && `x${t.at[0]},${t.at[1]}` === line.crossId,
    );
    if (!tile || tile.kind !== 'cross' || tile.control !== 'light') return [];
    const lanes = lanesOf(tile);
    const face = faceTowards(line.dir);
    const near = offsetPoint(line, line.dir, 0, (lanes * LANE_WIDTH) / 2 + KERB_M);
    // Across the junction on the right, where a driver waiting at the line can see it.
    const far = offsetPoint(
      cellCentre(tile.at),
      line.dir,
      boxHalf(lanes) + (tile.crosswalks ? CROSSWALK_DEPTH : 0) + 1.5,
      lanes * LANE_WIDTH + KERB_M,
    );
    return [
      { crossId: line.crossId, dir: line.dir, ...near, face, near: true },
      { crossId: line.crossId, dir: line.dir, ...far, face, near: false },
    ];
  });
}

/** Pedestrian lights at both ends of every junction crosswalk, each read by walkers heading to it. */
export function walkerPosts(map: RoadMap): WalkerPost[] {
  return map.crosswalks.flatMap((zebra) => {
    if (!zebra.crossId) return [];
    const ends: Dir[] = zebra.axis === 'ew' ? ['e', 'w'] : ['s', 'n'];
    return ends.map((walks) => ({
      crosswalkId: zebra.id,
      crossId: zebra.crossId ?? '',
      axis: zebra.axis,
      walks,
      ...offsetPoint(zebra, walks, zebra.halfLength + 1, 0),
      face: faceTowards(walks),
    }));
  });
}
