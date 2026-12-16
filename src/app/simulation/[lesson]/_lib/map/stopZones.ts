// The level's red stretches (route metres where standing still fails) as a driver meets them on a real
// road: "Түр зогсохыг хориглоно" (2.27) — or "Удаан зогсохыг хориглоно" (2.28) where only a long stop
// is forbidden — on the right pavement 2 m before the stretch, the same sign over an "end" plate 2 m
// after it, and a yellow kerb line along it (solid: no stopping, dashed: no long stop).
import type { SignType } from '@/lib/questions/types';
import type { SimLevel } from '@/lib/simLevels/types';
import type { RoadMap, SignSpot } from './buildMap';
import {
  boxHalfOf,
  cellAt,
  cellCentre,
  cellKey,
  CROSSWALK_DEPTH,
  LANE_WIDTH,
  nearestDir,
  offsetPoint,
  roadEdge,
} from './geometry';
import { faceTowards, signSpots } from './props';
import { pointAlong, routePath, type RoutePath } from './route';

const KERB_M = 1.3; // pavement post, as for the tile signs
const START_AT_M = [-2, -5, 2, 4]; // before the stretch (clear of a zebra's sign), or just into it past a junction
const END_AT_M = [2, 4, 6]; // after the stretch, stepping on past another sign's post
const CLEAR_M = 1.5;
const ZEBRA_CLEAR_M = 3; // no post at the edge of a zebra, where people step off
const OWN_SIGN_M = 30; // the level's own sign this close to the start already signs the stretch
const NEXT_SIGN_M = 6; // a stopping sign this close after the end takes over from the stretch's
const JUNCTION_AHEAD_M = 8; // a stretch ending this close to a junction ends there by law
const STOP_SIGNS: SignType[] = ['noStopping', 'noParking', 'endAll'];

/** `kerb`: the stretch is signed, so the real road shows a yellow kerb line along it. */
export type KerbLine = { fromM: number; toM: number; dashed: boolean; kerb: boolean };

/** The yellow kerb line of each red stretch. */
export function noStopKerbs(level: SimLevel): KerbLine[] {
  const goal = level.goal;
  return (goal?.bannedM ?? []).map(([fromM, toM]) => ({
    fromM,
    toM,
    dashed: goal?.parkingOnly === true,
    kerb: goal?.unmarked !== true,
  }));
}

/** The right-hand pavement level with route metre `metres`: measured from the road's axis to its
 *  real edge, so one-way roads, several lanes and side strips all keep the post off the asphalt. */
function spotAt(
  map: RoadMap,
  path: RoutePath,
  metres: number,
  type: SignType,
  below?: SignType,
): SignSpot {
  const point = pointAlong(path, metres);
  const dir = nearestDir(point.heading);
  const tile = map.byCell.get(cellKey(cellAt(point.x, point.z)));
  const centre = tile ? cellCentre(tile.at) : point;
  const isNs = dir === 'n' || dir === 's';
  const onAxis = { x: isNs ? centre.x : point.x, z: isNs ? point.z : centre.z };
  const edge = tile ? roadEdge(tile) : LANE_WIDTH;
  const spot = { type, ...offsetPoint(onAxis, dir, 0, edge + KERB_M), face: faceTowards(dir) };
  return below ? { ...spot, below } : spot;
}

function inJunction(map: RoadMap, path: RoutePath, metres: number): boolean {
  const point = pointAlong(path, metres);
  const tile = map.byCell.get(cellKey(cellAt(point.x, point.z)));
  if (tile?.kind !== 'cross') return false;
  const centre = cellCentre(tile.at);
  const reach = boxHalfOf(tile) + (tile.crosswalks ? CROSSWALK_DEPTH : 0);
  return Math.abs(point.x - centre.x) < reach && Math.abs(point.z - centre.z) < reach;
}

const near = (a: SignSpot, b: SignSpot, metres: number) =>
  Math.hypot(a.x - b.x, a.z - b.z) < metres;

function nearZebra(map: RoadMap, spot: SignSpot): boolean {
  return map.crosswalks.some((zebra) => {
    const halfX = zebra.axis === 'ew' ? zebra.halfLength : zebra.depth / 2;
    const halfZ = zebra.axis === 'ew' ? zebra.depth / 2 : zebra.halfLength;
    const gap = Math.hypot(
      Math.max(Math.abs(spot.x - zebra.x) - halfX, 0),
      Math.max(Math.abs(spot.z - zebra.z) - halfZ, 0),
    );
    return gap < ZEBRA_CLEAR_M;
  });
}

/** The first of the candidate metres whose post stands clear of junctions, zebras and other posts. */
function firstClear(
  map: RoadMap,
  path: RoutePath,
  others: SignSpot[],
  candidates: number[],
  make: (metres: number) => SignSpot,
): SignSpot | null {
  for (const metres of candidates) {
    if (metres < 0 || metres > path.length || inJunction(map, path, metres)) continue;
    const spot = make(metres);
    if (nearZebra(map, spot)) continue;
    if (!others.some((other) => near(other, spot, CLEAR_M))) return spot;
  }
  return null;
}

export function stopZoneSigns(level: SimLevel, map: RoadMap): SignSpot[] {
  const goal = level.goal;
  if (!goal?.bannedM || goal.unmarked) return [];
  const type: SignType = goal.parkingOnly ? 'noParking' : 'noStopping';
  const path = routePath(map, level.player);
  const placed: SignSpot[] = [];
  const others = () => [...signSpots(map), ...placed];
  for (const [fromM, toM] of goal.bannedM) {
    const probe = spotAt(map, path, fromM, type);
    const signed = signSpots(map).some(
      (spot) => spot.type === type && spot.face === probe.face && near(spot, probe, OWN_SIGN_M),
    );
    const start = signed
      ? null
      : firstClear(
          map,
          path,
          others(),
          START_AT_M.map((m) => fromM + m),
          (m) => spotAt(map, path, m, type),
        );
    if (start) placed.push(start);

    const ahead = pointAlong(path, toM + JUNCTION_AHEAD_M);
    const tileAhead = map.byCell.get(cellKey(cellAt(ahead.x, ahead.z)));
    if (toM + JUNCTION_AHEAD_M > path.length || tileAhead?.kind === 'cross') continue;
    const endProbe = spotAt(map, path, toM, type);
    const takenOver = signSpots(map).some(
      (spot) =>
        STOP_SIGNS.includes(spot.type) &&
        spot.face === endProbe.face &&
        near(spot, endProbe, NEXT_SIGN_M),
    );
    if (takenOver) continue;
    const end = firstClear(
      map,
      path,
      others(),
      END_AT_M.map((m) => toM + m),
      (m) => spotAt(map, path, m, type, 'plateEnd'),
    );
    if (end) placed.push(end);
  }
  return placed;
}
