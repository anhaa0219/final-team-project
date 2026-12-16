// The free-drive city: a level like any other (so the map, traffic and signs are the usual ones),
// but with streets to roam instead of a route: 4 × 3 junctions, 120 m apart, two lanes each way.
import type {
  Cell,
  CrossTile,
  Dir,
  RoadTile,
  SimLevel,
  Tile,
  TrafficDef,
  Turn,
  WalkerDef,
} from '@/lib/simLevels/types';
import { buildMap } from '../map/buildMap';
import { cellCentre, cellKey, laneOffset, neighbour, offsetPoint, turnTo } from '../map/geometry';

const COLS = [0, 3, 6, 9];
const ROWS = [0, 3, 6];
const LANES = 2;
const LIMIT_KMH = 60;
const LIGHTS = ['3,3', '6,3', '3,0', '6,6'];
const ZEBRAS = ['4,3', '7,6', '9,2'];
const FEATURES: Partial<Record<string, RoadTile['feature']>> = { '3,1': 'bridge', '6,4': 'tunnel' };

function crossTile(at: Cell): CrossTile {
  if (LIGHTS.includes(cellKey(at))) {
    return { kind: 'cross', at, control: 'light', lanes: LANES, crosswalks: true };
  }
  // The road round the city is the main road; the streets that meet it give way.
  const isSide = at[0] === COLS[0] || at[0] === COLS[COLS.length - 1];
  return { kind: 'cross', at, control: 'main', mainAxis: isSide ? 'ns' : 'ew', lanes: LANES };
}

function cityTiles(): Tile[] {
  const tiles: Tile[] = [];
  for (let col = COLS[0]; col <= COLS[COLS.length - 1]; col++) {
    for (let row = ROWS[0]; row <= ROWS[ROWS.length - 1]; row++) {
      const [onNs, onEw] = [COLS.includes(col), ROWS.includes(row)];
      const at: Cell = [col, row];
      if (onNs && onEw) tiles.push(crossTile(at));
      else if (onNs || onEw) {
        tiles.push({
          kind: 'road',
          at,
          axis: onNs ? 'ns' : 'ew',
          lanes: LANES,
          crosswalk: ZEBRAS.includes(cellKey(at)),
          feature: FEATURES[cellKey(at)],
        });
      }
    }
  }
  return tiles;
}

const TILES = cityTiles();

type Loop = { id: string; corners: [Cell, Cell]; turn: 'left' | 'right'; from: Cell; dir: Dir };

/** Extra turns after one lap, so a car near the end of its lap already sees the next one. */
const LOOK_AHEAD_TURNS = 4;

/** Round the block between two opposite corners for ever: every turn of one lap, then some. */
function loopRoute({ corners: [a, b], turn, from, dir }: Loop): Turn[] {
  const lap: Turn[] = [];
  let [cell, heading] = [from, dir];
  do {
    const isCorner =
      (cell[0] === a[0] || cell[0] === b[0]) && (cell[1] === a[1] || cell[1] === b[1]);
    if (COLS.includes(cell[0]) && ROWS.includes(cell[1])) {
      lap.push(isCorner ? turn : 'straight');
      if (isCorner) heading = turnTo(heading, turn);
    }
    cell = neighbour(cell, heading);
  } while (cellKey(cell) !== cellKey(from));
  return lap;
}

const RING: [Cell, Cell] = [
  [0, 0],
  [9, 6],
];
const LOOPS: Loop[] = [
  { id: 'ring-a', corners: RING, turn: 'right', from: [0, 4], dir: 'n' },
  { id: 'ring-b', corners: RING, turn: 'right', from: [9, 4], dir: 's' },
  { id: 'ring-c', corners: RING, turn: 'left', from: [4, 0], dir: 'e' },
  { id: 'ring-d', corners: RING, turn: 'left', from: [5, 6], dir: 'w' },
  { id: 'west', corners: [[0, 0], [3, 3]], turn: 'right', from: [1, 3], dir: 'e' }, // prettier-ignore
  { id: 'middle', corners: [[3, 0], [6, 6]], turn: 'right', from: [3, 4], dir: 'n' }, // prettier-ignore
  { id: 'north', corners: [[3, 3], [9, 6]], turn: 'left', from: [8, 3], dir: 'e' }, // prettier-ignore
  { id: 'east', corners: [[6, 0], [9, 3]], turn: 'right', from: [7, 3], dir: 'e' }, // prettier-ignore
];

/** Crossings in one lap of each car, by traffic id: what `freeTraffic` needs to wrap it round. */
export const LAP_CROSSINGS = new Map(LOOPS.map((loop) => [loop.id, loopRoute(loop).length]));

const TRAFFIC: TrafficDef[] = LOOPS.map((loop, i) => {
  const lap = loopRoute(loop);
  return {
    id: loop.id,
    kind: 'car',
    speedKmh: 38 + (i % 4) * 4,
    route: {
      at: loop.from,
      dir: loop.dir,
      lane: loop.turn === 'right' ? 0 : LANES - 1, // the lane its turns are made from
      turns: [...lap, ...lap.slice(0, LOOK_AHEAD_TURNS)],
    },
  };
});

const WALKED_ZEBRAS = ['z4,3', 'z7,6', 'z9,2', 'x3,0:e', 'x3,3:n', 'x6,3:w', 'x6,6:s'];

function cityWalkers(): WalkerDef[] {
  const { crosswalks } = buildMap(TILES, LIMIT_KMH);
  return WALKED_ZEBRAS.flatMap((id, i) => {
    const crosswalk = crosswalks.findIndex((zebra) => zebra.id === id);
    if (crosswalk < 0) return [];
    return [{ id, crosswalk, fromSide: i % 2 === 0 ? ('right' as const) : ('left' as const) }];
  });
}

export type Star = { x: number; z: number };

const starAt = (at: Cell, dir: Dir, lane: number): Star =>
  offsetPoint(cellCentre(at), dir, 0, laneOffset(LANES, lane));

/** On the lanes, one within sight of the start, the rest in every part of the city. */
export const STARS: Star[] = [
  starAt([2, 0], 'e', 0),
  starAt([5, 0], 'e', 1),
  starAt([8, 0], 'e', 0),
  starAt([9, 5], 'n', 0),
  starAt([7, 3], 'w', 1),
  starAt([6, 4], 'n', 0), // in the tunnel
  starAt([4, 6], 'w', 0),
  starAt([0, 5], 's', 0),
  starAt([2, 3], 'e', 1),
  starAt([3, 1], 's', 0), // on the bridge
];

export const FREE_CITY: SimLevel = {
  id: 'free',
  chapter: 0,
  position: 0,
  title: 'Чөлөөт жолоодлого',
  task: 'Хотоор дуртай тийшээ яваарай.',
  law: { clause: null, text: '' },
  limitKmh: LIMIT_KMH,
  tiles: TILES,
  player: { at: [1, 0], dir: 'e' },
  traffic: TRAFFIC,
  walkers: cityWalkers(),
  light: { greenS: 14, offsetS: 0 },
  rules: [], // freeRules.ts counts mistakes instead of failing the drive
  flaw: 'speed',
  flawReason: '',
};
