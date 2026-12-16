// Where signs and traffic-light posts stand: on the right-hand pavement, facing the traffic.
import type { Axis, Dir } from '@/lib/simLevels/types';
import type { Face } from '@/lib/questions/types';
import { mergedSigns } from './autoSigns';
import type { RoadMap, SignSpot } from './buildMap';
import {
  boxHalfOf,
  roadEdge,
  cellAt,
  cellCentre,
  cellKey,
  CROSSWALK_DEPTH,
  DIR_VECTOR,
  LANE_WIDTH,
  lanesOf,
  offsetPoint,
  opposite,
  TILE,
} from './geometry';

export type { SignSpot };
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

function tileSigns(map: RoadMap): SignSpot[] {
  return map.tiles.flatMap((tile) => {
    const centre = cellCentre(tile.at);
    const ahead =
      tile.kind === 'cross'
        ? -(boxHalfOf(tile) + (tile.crosswalks ? CROSSWALK_DEPTH : 0) + 6)
        : -TILE / 2 + 4;
    const signs = mergedSigns(map).get(cellKey(tile.at)) ?? [];
    return signs.map((sign, i) => {
      const side = sign.left ? -1 : 1; // a sign on the left-hand pavement (one-way roads)
      // Signs for the same approach and pavement stand one behind another, 1.2 m apart.
      const before = signs
        .slice(0, i)
        .filter((other) => other.dir === sign.dir && !other.left === !sign.left).length;
      const spot = offsetPoint(
        centre,
        sign.dir,
        ahead + before * 1.2,
        side * (roadEdge(tile) + KERB_M),
      );
      const placed = { type: sign.type, ...spot, face: faceTowards(sign.dir) };
      return sign.below ? { ...placed, below: sign.below } : placed;
    });
  });
}

/** "Явган хүний гарц" (5.19) on the right of each traffic stream, 1 m before every zebra. At a
 *  junction only traffic coming in reads it: the one leaving would have it inside the junction. */
function crosswalkSigns(map: RoadMap): SignSpot[] {
  return map.crosswalks.flatMap((zebra) => {
    if (zebra.footway || zebra.unmarked) return []; // a driveway pavement or an unpainted crossing
    const centre = cellCentre(cellAt(zebra.x, zebra.z));
    const travels = (zebra.axis === 'ew' ? ['n', 's'] : ['e', 'w']) as Dir[];
    const readers = zebra.crossId
      ? travels.filter((dir) => {
          const towards = DIR_VECTOR[dir];
          return towards.x * (centre.x - zebra.x) + towards.z * (centre.z - zebra.z) > 0;
        })
      : travels;
    return readers.map((dir) => ({
      type: 'crosswalk' as const,
      ...offsetPoint(zebra, dir, -(zebra.depth / 2 + 1), zebra.halfLength + KERB_M),
      face: faceTowards(dir),
    }));
  });
}

/** Every sign of the level; a sign that would stand on a light post moves 2 m back. */
export function signSpots(map: RoadMap): SignSpot[] {
  const posts = lightPosts(map);
  const facing = Object.fromEntries(
    (['n', 'e', 's', 'w'] as Dir[]).map((dir) => [faceTowards(dir), dir]),
  ) as Record<Face, Dir>;
  return [...tileSigns(map), ...crosswalkSigns(map), ...map.extraSpots].map((spot) => {
    const clash = posts.some((post) => Math.hypot(post.x - spot.x, post.z - spot.z) <= 1.5);
    return clash ? { ...spot, ...offsetPoint(spot, facing[spot.face], -2, 0) } : spot;
  });
}

/** Light posts of signalled junctions; an officer junction has them only if the level has lights. */
export function lightPosts(map: RoadMap, hasLight = true): LightPost[] {
  return map.stopLines.flatMap((line) => {
    const tile = map.tiles.find(
      (t) => t.kind === 'cross' && `x${t.at[0]},${t.at[1]}` === line.crossId,
    );
    if (tile?.kind !== 'cross') return [];
    const isSignalled = tile.control === 'light' || (tile.control === 'officer' && hasLight);
    if (!isSignalled) return [];
    const lanes = lanesOf(tile);
    const face = faceTowards(line.dir);
    const near = offsetPoint(line, line.dir, 0, (lanes * LANE_WIDTH) / 2 + KERB_M);
    // Across the junction on the right, where a driver waiting at the line can see it.
    const far = offsetPoint(
      cellCentre(tile.at),
      line.dir,
      boxHalfOf(tile) + (tile.crosswalks ? CROSSWALK_DEPTH : 0) + 1.5,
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
