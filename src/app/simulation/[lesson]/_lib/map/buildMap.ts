// Turns a level's tiles into what traffic and rules need: lanes, junction connectors, stop lines,
// crosswalks and the asphalt area.
import type { Face, SignType } from '@/lib/questions/types';
import type { ParkingLot } from '@/lib/simLevels/parking/types';
import type {
  Axis,
  Cell,
  Dir,
  RoadTile,
  Tile,
  RouteTurn,
  SideStrip,
  TileSign,
} from '@/lib/simLevels/types';
import { addCross, rectAround } from './junction';
import {
  cellCentre,
  cellKey,
  CROSSWALK_DEPTH,
  LANE_WIDTH,
  laneCount,
  laneOffset,
  lanesOf,
  offsetPoint,
  roadEdge,
  SIDE_STRIP_M,
  TILE,
  type Point,
} from './geometry';

export type Lane = { id: string; dir: Dir; index: number; points: Point[]; limitKmh: number };
export type Movement = { crossId: string; from: Dir; turn: RouteTurn };
export type Connector = Movement & {
  id: string;
  fromLane: number;
  toLane: number;
  points: Point[];
};
/** Centre of the line across the lanes coming in (`width` metres: one half, or a one-way road). */
export type StopLine = { crossId: string; dir: Dir; x: number; z: number; width: number };
export type Crosswalk = {
  id: string;
  crossId: string | null; // the junction whose lights it follows, null on a plain road
  x: number;
  z: number;
  axis: Axis; // the way pedestrians walk
  halfLength: number;
  depth: number;
  footway?: boolean; // the pavement across a driveway: walkers use it, nothing is painted
  unmarked?: boolean; // walkers cross here, but there is no zebra (no paint, no signs)
};
export type Rect = { minX: number; maxX: number; minZ: number; maxZ: number };
/** A side strip beyond a road's edge line, or a whole unpaved tile, drawn in its own colour. */
export type StripRect = Rect & { kind: SideStrip | 'dirt' | 'yard' };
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
  strips: StripRect[];
  extraSigns: PlacedSign[]; // signs read from the level's traffic (bus stops)
  extraSpots: SignSpot[]; // signs at a route metre rather than a tile start (no-stopping stretches)
  parking?: ParkingLot; // a car park or kerb spaces beside the road
};

export { crossIdOf } from './junction';

/** The travel directions a road tile carries: both ways, or only its one-way direction. */
export function roadDirs(tile: RoadTile): Dir[] {
  if (tile.oneWay) return [tile.oneWay];
  return tile.axis === 'ns' ? ['n', 's'] : ['e', 'w'];
}

function addRoad(map: RoadMap, tile: RoadTile) {
  const centre = cellCentre(tile.at);
  const lanes = lanesOf(tile);
  const limitKmh = tile.limitKmh ?? map.defaultLimitKmh;
  for (const dir of roadDirs(tile)) {
    const first = tile.side ? -1 : 0; // the side strip is lane -1
    for (let index = first; index < laneCount(tile); index++) {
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
  const axisDir: Dir = tile.axis === 'ns' ? 'n' : 'e';
  const [a, b] = [
    offsetPoint(centre, axisDir, -TILE / 2, 0),
    offsetPoint(centre, axisDir, TILE / 2, 0),
  ];
  const strip = tile.side ? SIDE_STRIP_M : 0;
  map.asphalt.push(rectAround(a, b, lanes * LANE_WIDTH + strip));
  if (tile.surface)
    map.strips.push({ ...rectAround(a, b, lanes * LANE_WIDTH), kind: tile.surface });
  if (tile.side) {
    for (const sign of [-1, 1]) {
      const edge = sign * (lanes * LANE_WIDTH + strip / 2);
      map.strips.push({
        ...rectAround(
          offsetPoint(a, axisDir, 0, edge),
          offsetPoint(b, axisDir, 0, edge),
          strip / 2,
        ),
        kind: tile.side,
      });
    }
  }
  if (tile.crosswalk) map.crosswalks.push(midBlockZebra(tile));
  else if (tile.unmarkedCrossing) map.crosswalks.push({ ...midBlockZebra(tile), unmarked: true });
  if (tile.bikeCrossing) map.strips.push({ ...bikeCrossingRect(tile), kind: 'bike' });
}

const BIKE_CROSSING_M = 3; // depth of the red band a cycle path paints across the road

/** The red band of a cycle crossing across the middle of a plain road tile, kerb to kerb. */
function bikeCrossingRect(tile: RoadTile): Rect {
  const centre = cellCentre(tile.at);
  const across: Dir = tile.axis === 'ns' ? 'e' : 'n';
  const edge = roadEdge(tile);
  const [a, b] = [offsetPoint(centre, across, -edge, 0), offsetPoint(centre, across, edge, 0)];
  return rectAround(a, b, BIKE_CROSSING_M / 2);
}

/** A zebra across the middle of a plain road tile, kerb to kerb (over a side strip too). */
function midBlockZebra(tile: RoadTile): Crosswalk {
  return {
    id: `z${cellKey(tile.at)}`,
    crossId: null,
    ...cellCentre(tile.at),
    axis: tile.axis === 'ns' ? 'ew' : 'ns',
    halfLength: roadEdge(tile),
    depth: CROSSWALK_DEPTH,
  };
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
    strips: [],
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
