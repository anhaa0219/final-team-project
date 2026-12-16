// Turns a level's tiles into what traffic and rules need: lanes, junction connectors, stop lines,
// crosswalks and the asphalt area.
import type { Face, SignType } from '@/lib/questions/types';
import type { ParkingLot } from '@/lib/simLevels/parking/types';
import type {
  Axis,
  Cell,
  CrossTile,
  Dir,
  RoadTile,
  Tile,
  TileSign,
  Turn,
} from '@/lib/simLevels/types';
import {
  axisOf,
  boxHalf,
  cellCentre,
  cellKey,
  CROSSWALK_DEPTH,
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

export type Lane = { id: string; dir: Dir; index: number; points: Point[]; limitKmh: number };
export type Movement = { crossId: string; from: Dir; turn: Turn };
export type Connector = Movement & {
  id: string;
  fromLane: number;
  toLane: number;
  points: Point[];
};
export type StopLine = { crossId: string; dir: Dir; x: number; z: number }; // centre of its half
export type Crosswalk = {
  id: string;
  crossId: string | null; // the junction whose lights it follows, null on a plain road
  x: number;
  z: number;
  axis: Axis; // the way pedestrians walk
  halfLength: number;
  depth: number;
};
export type Rect = { minX: number; maxX: number; minZ: number; maxZ: number };
/** A sign the map adds on top of the level's own: `sign` on the tile at `cell`. */
export type PlacedSign = { cell: Cell; sign: TileSign };
/** A sign post where it stands: `face` looks at the traffic reading it, `below` is a plate under it. */
export type SignSpot = { type: SignType; x: number; z: number; face: Face; below?: SignType };

export type RoadMap = {
  tiles: Tile[];
  byCell: Map<string, Tile>;
  defaultLimitKmh: number;
  hasLight: boolean; // the level has traffic lights (officer junctions show them only then)
  lanes: Lane[];
  connectors: Connector[];
  stopLines: StopLine[];
  crosswalks: Crosswalk[];
  asphalt: Rect[];
  extraSigns: PlacedSign[]; // signs read from the level's traffic (bus stops)
  extraSpots: SignSpot[]; // signs at a route metre rather than a tile start (no-stopping stretches)
  parking?: ParkingLot; // a car park or kerb spaces beside the road
};

const DIRS: Dir[] = ['n', 'e', 's', 'w'];
const CURVE_STEPS = 12;

export function crossIdOf(tile: CrossTile): string {
  return `x${cellKey(tile.at)}`;
}

function rectAround(a: Point, b: Point, halfWidth: number): Rect {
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

function addRoad(map: RoadMap, tile: RoadTile) {
  const centre = cellCentre(tile.at);
  const lanes = lanesOf(tile);
  const limitKmh = tile.limitKmh ?? map.defaultLimitKmh;
  const dirs: Dir[] = tile.axis === 'ns' ? ['n', 's'] : ['e', 'w'];
  for (const dir of dirs) {
    for (let index = 0; index < lanes; index++) {
      const offset = laneOffset(lanes, index);
      map.lanes.push({
        id: `${cellKey(tile.at)}:${dir}${index}`,
        dir,
        index,
        limitKmh,
        points: [
          offsetPoint(centre, dir, -TILE / 2, offset),
          offsetPoint(centre, dir, TILE / 2, offset),
        ],
      });
    }
  }
  const [a, b] = [
    offsetPoint(centre, dirs[0], -TILE / 2, 0),
    offsetPoint(centre, dirs[0], TILE / 2, 0),
  ];
  map.asphalt.push(rectAround(a, b, lanes * LANE_WIDTH));
  if (tile.crosswalk) map.crosswalks.push(midBlockZebra(tile));
}

/** A zebra across the middle of a plain road tile. */
function midBlockZebra(tile: RoadTile): Crosswalk {
  return {
    id: `z${cellKey(tile.at)}`,
    crossId: null,
    ...cellCentre(tile.at),
    axis: tile.axis === 'ns' ? 'ew' : 'ns',
    halfLength: lanesOf(tile) * LANE_WIDTH,
    depth: CROSSWALK_DEPTH,
  };
}

function addConnectors(map: RoadMap, tile: CrossTile, arms: Dir[]) {
  const centre = cellCentre(tile.at);
  const lanes = lanesOf(tile);
  const half = boxHalf(lanes);
  const crossId = crossIdOf(tile);
  for (const arm of arms) {
    const from = opposite(arm); // travel direction of traffic coming in on this arm
    for (const exit of arms) {
      const turn = turnBetween(from, exit);
      if (exit === arm || !turn) continue;
      for (let fromLane = 0; fromLane < lanes; fromLane++) {
        const toLane = turn === 'straight' ? fromLane : turn === 'right' ? 0 : lanes - 1;
        const start = offsetPoint(centre, from, -half, laneOffset(lanes, fromLane));
        const end = offsetPoint(centre, exit, half, laneOffset(lanes, toLane));
        const control = axisOf(from) === 'ns' ? { x: start.x, z: end.z } : { x: end.x, z: start.z };
        map.connectors.push({
          id: `${crossId}:${from}${fromLane}>${exit}${toLane}`,
          crossId,
          from,
          turn,
          fromLane,
          toLane,
          points: turn === 'straight' ? [start, end] : curve(start, control, end),
        });
      }
    }
  }
}

function addCross(map: RoadMap, tile: CrossTile) {
  const centre = cellCentre(tile.at);
  const lanes = lanesOf(tile);
  const half = boxHalf(lanes);
  const crossId = crossIdOf(tile);
  const arms = DIRS.filter((dir) => map.byCell.has(cellKey(neighbour(tile.at, dir))));
  map.asphalt.push({
    minX: centre.x - half,
    maxX: centre.x + half,
    minZ: centre.z - half,
    maxZ: centre.z + half,
  });
  for (const arm of arms) {
    const into = opposite(arm);
    map.asphalt.push(
      rectAround(
        offsetPoint(centre, arm, half, 0),
        offsetPoint(centre, arm, TILE / 2, 0),
        lanes * LANE_WIDTH,
      ),
    );
    for (let index = 0; index < lanes; index++) {
      const offset = laneOffset(lanes, index);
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
    const zebraGap = tile.crosswalks ? CROSSWALK_DEPTH + STOP_GAP : STOP_GAP;
    const line = offsetPoint(centre, into, -(half + zebraGap), (lanes * LANE_WIDTH) / 2);
    map.stopLines.push({ crossId, dir: into, ...line });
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
}

/** `extraCrosswalks`: plain road cells that get a zebra after the level's own (their indices stay).
 *  `extraSigns`: signs that come from the level rather than its tiles; `extraSpots`: such signs
 *  placed at a point of their own. */
export type BuildOptions = {
  hasLight?: boolean;
  extraCrosswalks?: Cell[];
  extraSigns?: PlacedSign[];
  extraSpots?: SignSpot[];
};

export function buildMap(
  tiles: Tile[],
  defaultLimitKmh: number,
  { hasLight = true, extraCrosswalks = [], extraSigns = [], extraSpots = [] }: BuildOptions = {},
): RoadMap {
  const map: RoadMap = {
    tiles,
    byCell: new Map(tiles.map((tile) => [cellKey(tile.at), tile])),
    defaultLimitKmh,
    hasLight,
    lanes: [],
    connectors: [],
    stopLines: [],
    crosswalks: [],
    asphalt: [],
    extraSigns,
    extraSpots,
  };
  for (const tile of tiles) {
    if (tile.kind === 'road') addRoad(map, tile);
    else addCross(map, tile);
  }
  for (const cell of extraCrosswalks) {
    const tile = map.byCell.get(cellKey(cell));
    if (tile?.kind === 'road' && !tile.crosswalk) map.crosswalks.push(midBlockZebra(tile));
  }
  return map;
}
