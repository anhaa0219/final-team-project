// A junction tile: its box, the lanes on its arms, stop lines, zebras and the connectors every
// road user follows through it (turns, turning back, round a roundabout's island).
import type { CrossTile, Dir, RouteTurn, Tile } from '@/lib/simLevels/types';
import type { Rect, RoadMap } from './buildMap';
import {
  arrowTurn,
  axisOf,
  boxHalfOf,
  cellCentre,
  cellKey,
  CROSSWALK_DEPTH,
  ISLAND_M,
  LANE_WIDTH,
  laneOffset,
  lanesOf,
  neighbour,
  offsetPoint,
  opposite,
  STOP_GAP,
  TILE,
  turnBetween,
  type Point,
} from './geometry';

const DIRS: Dir[] = ['n', 'e', 's', 'w'];
const CURVE_STEPS = 12;
const ARC_STEPS = 16;

export function crossIdOf(tile: CrossTile): string {
  return `x${cellKey(tile.at)}`;
}

export function rectAround(a: Point, b: Point, halfWidth: number): Rect {
  const isNs = Math.abs(a.x - b.x) < 1e-6;
  return {
    minX: Math.min(a.x, b.x) - (isNs ? halfWidth : 0),
    maxX: Math.max(a.x, b.x) + (isNs ? halfWidth : 0),
    minZ: Math.min(a.z, b.z) - (isNs ? 0 : halfWidth),
    maxZ: Math.max(a.z, b.z) + (isNs ? 0 : halfWidth),
  };
}

function curve(from: Point, control: Point, to: Point): Point[] {
  return Array.from({ length: CURVE_STEPS + 1 }, (_, i) => {
    const t = i / CURVE_STEPS;
    const u = 1 - t;
    return {
      x: u * u * from.x + 2 * u * t * control.x + t * t * to.x,
      z: u * u * from.z + 2 * u * t * control.z + t * t * to.z,
    };
  });
}

/** The road tile on the `arm` side of a junction. */
export function armTile(map: RoadMap, cross: CrossTile, arm: Dir): Tile | undefined {
  return map.byCell.get(cellKey(neighbour(cross.at, arm)));
}

/** Can traffic travelling `dir` drive on this arm (a one-way road carries one direction)? */
export function carries(tile: Tile | undefined, dir: Dir): boolean {
  return tile?.kind !== 'road' || !tile.oneWay || tile.oneWay === dir;
}

/** Lanes per travel direction on an arm whose box has `lanes` per direction. */
export function armLanes(tile: Tile | undefined, lanes: number): number {
  return tile?.kind === 'road' && tile.oneWay ? 2 * lanes : Math.ceil(lanes);
}

/** A driveway junction: a yard or filling-station entrance, no stop lines. */
export function isDriveway(map: RoadMap, cross: CrossTile): boolean {
  return DIRS.some((arm) => {
    const tile = armTile(map, cross, arm);
    return tile?.kind === 'road' && tile.surface === 'yard';
  });
}

function turnFor(from: Dir, exit: Dir, arm: Dir): RouteTurn | null {
  return exit === arm ? 'uturn' : turnBetween(from, exit);
}

/** Lanes painted for `turn` from this approach; more than one means each keeps its place. */
function lanesFor(tile: CrossTile, from: Dir, turn: RouteTurn): number {
  const arrows = tile.arrows?.[from];
  return arrows ? arrows.filter((turns) => turns.includes(arrowTurn(turn))).length : 1;
}

function toLaneFor(
  tile: CrossTile,
  from: Dir,
  turn: RouteTurn,
  fromLane: number,
  counts: { in: number; out: number; outMiddle: boolean },
): number {
  const keep = lanesFor(tile, from, turn) > 1;
  if (turn === 'straight') return Math.min(fromLane, counts.out - 1);
  if (turn === 'right') return keep ? Math.min(fromLane, counts.out - 1) : 0;
  if (counts.outMiddle) return 0; // the shared middle lane is no place to turn into
  const leftmost = counts.out - 1;
  return keep ? Math.max(0, leftmost - (counts.in - 1 - fromLane)) : leftmost;
}

/** Into the box, half a circle round the centre, back out: from `fromOffset` to `toOffset`. */
function uTurnPoints(centre: Point, from: Dir, half: number, fromOffset: number, toOffset: number) {
  const middle = (fromOffset - toOffset) / 2;
  const radius = (fromOffset + toOffset) / 2;
  const arc = Array.from({ length: ARC_STEPS + 1 }, (_, i) => {
    const angle = (Math.PI * i) / ARC_STEPS;
    return offsetPoint(centre, from, radius * Math.sin(angle), middle + radius * Math.cos(angle));
  });
  return [
    offsetPoint(centre, from, -half, fromOffset),
    ...arc,
    offsetPoint(centre, from, -half, -toOffset),
  ];
}

const ARM_ANGLE: Record<Dir, number> = { n: 0, e: Math.PI / 2, s: Math.PI, w: -Math.PI / 2 };

/** Counter-clockwise round the island from the entry lane to the exit lane. */
function ringPoints(
  centre: Point,
  arm: Dir,
  exit: Dir,
  half: number,
  offsets: { in: number; out: number; ring: number },
): Point[] {
  const at = (angle: number, radius: number) => ({
    x: centre.x + radius * Math.sin(angle),
    z: centre.z - radius * Math.cos(angle),
  });
  const radius = offsets.ring;
  const enter = ARM_ANGLE[arm] - Math.asin(Math.min(0.9, offsets.in / radius));
  const leave = ARM_ANGLE[exit] + Math.asin(Math.min(0.9, offsets.out / radius));
  const sweep = (((enter - leave) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) || 2 * Math.PI;
  const steps = Math.ceil((ARC_STEPS * sweep) / Math.PI);
  const arc = Array.from({ length: steps + 1 }, (_, i) => at(enter - (sweep * i) / steps, radius));
  const from = opposite(arm);
  return [
    offsetPoint(centre, from, -half, offsets.in),
    ...arc,
    offsetPoint(centre, exit, half, offsets.out),
  ];
}

function connectorPoints(tile: CrossTile, arm: Dir, exit: Dir, turn: RouteTurn, lanes: number[]) {
  const [fromLane, toLane, inCount] = lanes;
  const centre = cellCentre(tile.at);
  const half = boxHalfOf(tile);
  const width = lanesOf(tile);
  const from = opposite(arm);
  const fromOffset = laneOffset(width, fromLane);
  const toOffset = laneOffset(width, toLane);
  if (tile.round) {
    const ring = ISLAND_M + LANE_WIDTH * (0.5 + (inCount - 1 - fromLane));
    return ringPoints(centre, arm, exit, half, { in: fromOffset, out: toOffset, ring });
  }
  if (turn === 'uturn') return uTurnPoints(centre, from, half, fromOffset, toOffset);
  const start = offsetPoint(centre, from, -half, fromOffset);
  const end = offsetPoint(centre, exit, half, toOffset);
  if (turn === 'straight') return [start, end];
  const control = axisOf(from) === 'ns' ? { x: start.x, z: end.z } : { x: end.x, z: start.z };
  return curve(start, control, end);
}

function addConnectors(map: RoadMap, tile: CrossTile, arms: Dir[]) {
  const crossId = crossIdOf(tile);
  const lanes = lanesOf(tile);
  for (const arm of arms) {
    const from = opposite(arm); // travel direction of traffic coming in on this arm
    const inTile = armTile(map, tile, arm);
    if (!carries(inTile, from)) continue;
    const inCount = armLanes(inTile, lanes);
    for (const exit of arms) {
      const turn = turnFor(from, exit, arm);
      if (!turn || (turn === 'uturn' && (tile.bend || arms.length < 3))) continue;
      const outTile = armTile(map, tile, exit);
      const counts = {
        in: inCount,
        out: armLanes(outTile, lanes),
        outMiddle: tile.middle === true,
      };
      const isBike = inTile?.kind === 'road' && inTile.side === 'bike' && turn === 'straight';
      for (let fromLane = isBike ? -1 : 0; fromLane < inCount; fromLane++) {
        const toLane = fromLane < 0 ? -1 : toLaneFor(tile, from, turn, fromLane, counts);
        map.connectors.push({
          id: `${crossId}:${from}${fromLane}>${exit}${toLane}${turn === 'uturn' ? 'u' : ''}`,
          crossId,
          from,
          turn,
          fromLane,
          toLane,
          points: connectorPoints(tile, arm, exit, turn, [fromLane, toLane, inCount]),
        });
      }
    }
  }
}

function addArmLanes(map: RoadMap, tile: CrossTile, arm: Dir, half: number) {
  const centre = cellCentre(tile.at);
  const lanes = lanesOf(tile);
  const road = armTile(map, tile, arm);
  const count = armLanes(road, lanes);
  const into = opposite(arm);
  for (let index = 0; index < count; index++) {
    const offset = laneOffset(lanes, index);
    if (carries(road, into)) {
      map.lanes.push({
        id: `${cellKey(tile.at)}:in-${into}${index}`,
        dir: into,
        index,
        limitKmh: map.defaultLimitKmh,
        points: [
          offsetPoint(centre, into, -TILE / 2, offset),
          offsetPoint(centre, into, -half, offset),
        ],
      });
    }
    if (carries(road, arm)) {
      map.lanes.push({
        id: `${cellKey(tile.at)}:out-${arm}${index}`,
        dir: arm,
        index,
        limitKmh: map.defaultLimitKmh,
        points: [
          offsetPoint(centre, arm, half, offset),
          offsetPoint(centre, arm, TILE / 2, offset),
        ],
      });
    }
  }
  if (!carries(road, into) || tile.bend || isDriveway(map, tile)) return;
  const zebraGap = tile.crosswalks ? CROSSWALK_DEPTH + STOP_GAP : STOP_GAP;
  const width = count * LANE_WIDTH;
  const line = offsetPoint(centre, into, -(half + zebraGap), lanes * LANE_WIDTH - width / 2);
  map.stopLines.push({ crossId: crossIdOf(tile), dir: into, width, ...line });
}

export function addCross(map: RoadMap, tile: CrossTile) {
  const centre = cellCentre(tile.at);
  const lanes = lanesOf(tile);
  const half = boxHalfOf(tile);
  const crossId = crossIdOf(tile);
  const arms = DIRS.filter((dir) => map.byCell.has(cellKey(neighbour(tile.at, dir))));
  map.asphalt.push({
    minX: centre.x - half,
    maxX: centre.x + half,
    minZ: centre.z - half,
    maxZ: centre.z + half,
  });
  for (const arm of arms) {
    map.asphalt.push(
      rectAround(
        offsetPoint(centre, arm, half, 0),
        offsetPoint(centre, arm, TILE / 2, 0),
        lanes * LANE_WIDTH,
      ),
    );
    addArmLanes(map, tile, arm, half);
    if (tile.crosswalks) {
      map.crosswalks.push({
        id: `${crossId}:${arm}`,
        crossId,
        ...offsetPoint(centre, arm, half + CROSSWALK_DEPTH / 2, 0),
        axis: axisOf(arm) === 'ns' ? 'ew' : 'ns',
        halfLength: lanes * LANE_WIDTH,
        depth: CROSSWALK_DEPTH,
      });
    }
  }
  addConnectors(map, tile, arms);
  if (tile.footway) addFootways(map, tile, half);
}

/** Where the pavement crosses a driveway's yard arm, just outside the box: walkers cross there. */
function addFootways(map: RoadMap, tile: CrossTile, half: number) {
  for (const arm of DIRS) {
    const road = armTile(map, tile, arm);
    if (road?.kind !== 'road' || road.surface !== 'yard') continue;
    map.crosswalks.push({
      id: `${crossIdOf(tile)}:${arm}`,
      crossId: crossIdOf(tile),
      ...offsetPoint(cellCentre(tile.at), arm, half + CROSSWALK_DEPTH / 2, 0),
      axis: axisOf(arm) === 'ns' ? 'ew' : 'ns',
      halfLength: lanesOf(road) * LANE_WIDTH,
      depth: CROSSWALK_DEPTH,
      footway: true,
    });
  }
}
