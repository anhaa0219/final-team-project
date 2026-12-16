// Signs the road layout calls for, read from the same data the judge and the traffic use: priority
// signs at junctions, warnings one tile before them, before plain-road zebras and before tunnels,
// yard (living zone) ends, speed limits where they change. A level's own (hand-placed) signs always stay and switch the
// matching automatic ones off.
import type { SignType } from '@/lib/questions/types';
import type { Cell, CrossTile, Dir, RoadTile, TileSign } from '@/lib/simLevels/types';
import { crossIdOf, roadDirs, type Movement, type PlacedSign, type RoadMap } from './buildMap';
import { axisOf, cellAt, cellKey, neighbour, opposite, turnTo } from './geometry';
import { oneWaySigns } from './oneWaySigns';
import { livingZoneSigns } from './zoneSigns';
import { hillSigns } from './hillSigns';

export const PRIORITY_SIGNS: SignType[] = [
  'mainRoad',
  'endMainRoad',
  'giveWay',
  'stop',
  'equalCross',
  'crossroads',
  'sideRoad',
  'lightsAhead',
];
const RAIL_SIGNS: SignType[] = [
  'railBarrier',
  'railNoBarrier',
  'railCross',
  'railPost1',
  'railPost2',
  'railPost3',
];
const WALKER_SIGNS: SignType[] = ['pedWarn', 'pedWarnPlain', 'children'];
const TOWN_LIMIT_KMH = 60;
const DIRS: Dir[] = ['n', 'e', 's', 'w'];

export const SPEED_SIGN: Partial<Record<number, SignType>> = {
  20: 'speed20',
  40: 'speed40',
  50: 'speed50',
  60: 'speed60',
  70: 'speed70',
};
export const END_SPEED_SIGN: Partial<Record<number, SignType>> = {
  40: 'endSpeed40',
  50: 'endSpeed50',
};

type JunctionSigns = { near?: SignType; below?: SignType; also?: SignType; warn?: SignType }; // at the junction / one tile before

const isSpeedSign = (type: SignType) =>
  /^(speed|endSpeed)\d+$/.test(type) || type === 'endAll' || type === 'living';

function plainRoad(map: RoadMap, cell: Cell): RoadTile | null {
  const tile = map.byCell.get(cellKey(cell));
  return tile?.kind === 'road' && !tile.rail ? tile : null;
}

function hasHand(map: RoadMap, cells: Cell[], dir: Dir, group: SignType[]): boolean {
  return cells.some((cell) =>
    (map.byCell.get(cellKey(cell))?.signs ?? []).some(
      (sign) => sign.dir === dir && group.includes(sign.type),
    ),
  );
}

/** A junction with railway tracks on one of its arms: a level crossing. */
export function isRailCrossing(map: RoadMap, tile: CrossTile): boolean {
  return DIRS.some((dir) => {
    const arm = map.byCell.get(cellKey(neighbour(tile.at, dir)));
    return arm?.kind === 'road' && arm.rail === true;
  });
}

/** The plate under a priority sign showing where the main road goes, as seen coming `dir`. */
function mainPlate([a, b]: [Dir, Dir], dir: Dir): SignType {
  const side = (arm: Dir) =>
    arm === opposite(dir) ? 'B' : arm === dir ? 'T' : arm === turnTo(dir, 'left') ? 'L' : 'R';
  const [first, second] = [side(a), side(b)].sort((x, y) => 'BTLR'.indexOf(x) - 'BTLR'.indexOf(y));
  return `plateMain${first}${second}` as SignType;
}

/** A junction with a dirt or yard arm: who goes first follows from the surface, no signs. */
function isUnsigned(map: RoadMap, tile: CrossTile): boolean {
  return DIRS.some((dir) => {
    const arm = map.byCell.get(cellKey(neighbour(tile.at, dir)));
    return arm?.kind === 'road' && arm.surface !== undefined;
  });
}

function prioritySigns(map: RoadMap, tile: CrossTile, dir: Dir): JunctionSigns {
  if (isUnsigned(map, tile)) return {};
  if (tile.round) return { near: 'giveWay', also: 'roundabout', warn: 'roundaboutAhead' };
  // Priority signs stand at lights too: they rule when the lights flash yellow or go dark.
  if (tile.mainArms) {
    const isMain = tile.mainArms.includes(opposite(dir));
    return { near: isMain ? 'mainRoad' : 'giveWay', below: mainPlate(tile.mainArms, dir) };
  }
  if (tile.mainAxis && tile.control !== 'officer') {
    return { near: axisOf(dir) === tile.mainAxis ? 'mainRoad' : 'giveWay' };
  }
  if (tile.control === 'main' || tile.control === 'none') return { warn: 'equalCross' };
  if (tile.control === 'light' || map.hasLight) return { warn: 'lightsAhead' };
  return {}; // an officer without lights: his signals rule, no sign
}

function railSigns(tile: CrossTile): JunctionSigns {
  return tile.control === 'light'
    ? { warn: 'railBarrier' }
    : { near: 'railCross', warn: 'railNoBarrier' };
}

/** Only two streets meeting at a right angle: a bend in the road, nobody to give way to. */
function isBend(map: RoadMap, tile: CrossTile): boolean {
  const arms = DIRS.filter((dir) => map.byCell.has(cellKey(neighbour(tile.at, dir))));
  return arms.length === 2 && arms[1] !== opposite(arms[0]);
}

function junctionSigns(map: RoadMap, tile: CrossTile): PlacedSign[] {
  if (isBend(map, tile) || tile.bend) return [];
  const isRail = isRailCrossing(map, tile);
  return DIRS.flatMap((dir) => {
    const before = neighbour(tile.at, opposite(dir));
    const approach = map.byCell.get(cellKey(before));
    if (!approach || (approach.kind === 'road' && approach.rail)) return [];
    const group = isRail ? RAIL_SIGNS : PRIORITY_SIGNS;
    if (hasHand(map, [tile.at, before], dir, group)) return [];
    const { near, below, also, warn } = isRail ? railSigns(tile) : prioritySigns(map, tile, dir);
    const placed: PlacedSign[] = [];
    if (near)
      placed.push({
        cell: tile.at,
        sign: below ? { type: near, dir, below } : { type: near, dir },
      });
    if (also) placed.push({ cell: tile.at, sign: { type: also, dir } });
    if (warn && plainRoad(map, before)) placed.push({ cell: before, sign: { type: warn, dir } });
    return placed;
  });
}

/** A speed sign rules up to the next junction: where the road starts or leaves a junction (or a
 *  railway), any limit other than the town's is signed afresh and a zone that ended needs no "end". */
function speedSign(map: RoadMap, tile: RoadTile, dir: Dir): SignType | undefined {
  const limitOf = (road: RoadTile) => road.limitKmh ?? map.defaultLimitKmh;
  const limit = limitOf(tile);
  const previous = map.byCell.get(cellKey(neighbour(tile.at, opposite(dir))));
  if (previous?.kind !== 'road' || previous.rail || previous.living) {
    return limit === TOWN_LIMIT_KMH ? undefined : SPEED_SIGN[limit];
  }
  const before = limitOf(previous);
  if (before === limit) return undefined;
  if (limit === TOWN_LIMIT_KMH) return END_SPEED_SIGN[before] ?? SPEED_SIGN[limit];
  return SPEED_SIGN[limit];
}

function speedSigns(map: RoadMap): PlacedSign[] {
  const handDirs = new Set(
    map.tiles.flatMap((tile) =>
      (tile.signs ?? []).filter((s) => isSpeedSign(s.type)).map((s) => s.dir),
    ),
  );
  return map.tiles.flatMap((tile) => {
    if (tile.kind !== 'road' || tile.rail || tile.living) return []; // 5.23 sets a yard's limit
    return roadDirs(tile).flatMap((dir) => {
      const type = handDirs.has(dir) ? undefined : speedSign(map, tile, dir);
      return type ? [{ cell: tile.at, sign: { type, dir } }] : [];
    });
  });
}

/** "Явган хүний гарц" warnings one tile before every zebra that is not at a junction. */
function walkerSigns(map: RoadMap): PlacedSign[] {
  return map.crosswalks.flatMap((zebra) => {
    if (zebra.crossId || zebra.unmarked) return [];
    const cell = cellAt(zebra.x, zebra.z);
    const dirs: Dir[] = zebra.axis === 'ew' ? ['n', 's'] : ['e', 'w'];
    return dirs.flatMap((dir) => {
      const before = neighbour(cell, opposite(dir));
      if (hasHand(map, [cell, before], dir, WALKER_SIGNS)) return [];
      return [{ cell: plainRoad(map, before) ? before : cell, sign: { type: 'pedWarn', dir } }];
    });
  });
}

/** "Хонгил" (1.27) one tile before a tunnel, for traffic heading into it from a plain road. */
function tunnelSigns(map: RoadMap): PlacedSign[] {
  return map.tiles.flatMap((tile) => {
    if (tile.kind !== 'road' || tile.feature !== 'tunnel') return [];
    return roadDirs(tile).flatMap((dir) => {
      const before = neighbour(tile.at, opposite(dir));
      const approach = plainRoad(map, before);
      if (!approach || approach.feature === 'tunnel') return [];
      if (hasHand(map, [tile.at, before], dir, ['tunnel'])) return [];
      return [{ cell: before, sign: { type: 'tunnel' as const, dir } }];
    });
  });
}

const cache = new WeakMap<RoadMap, Map<string, TileSign[]>>();

/** Every tile's signs: the level's own first, then the automatic ones (no exact repeats). */
/** Does a "STOP" sign stand on the approach this movement comes in on? */
export function hasStopSign(map: RoadMap, movement: Movement): boolean {
  const cross = map.tiles.find((t) => t.kind === 'cross' && crossIdOf(t) === movement.crossId);
  if (!cross) return false;
  const approach = neighbour(cross.at, opposite(movement.from));
  const signs = mergedSigns(map).get(cellKey(approach)) ?? [];
  return signs.some((sign) => sign.type === 'stop' && sign.dir === movement.from);
}

export function mergedSigns(map: RoadMap): Map<string, TileSign[]> {
  const cached = cache.get(map);
  if (cached) return cached;
  const merged = new Map<string, TileSign[]>();
  const add = (cell: Cell, sign: TileSign) => {
    const list = merged.get(cellKey(cell)) ?? [];
    const isSame = (s: TileSign) =>
      s.type === sign.type && s.dir === sign.dir && !s.left === !sign.left;
    if (!list.some(isSame)) list.push(sign);
    merged.set(cellKey(cell), list);
  };
  for (const tile of map.tiles) for (const sign of tile.signs ?? []) add(tile.at, sign);
  const auto = [
    ...map.extraSigns,
    ...map.tiles.flatMap((tile) => (tile.kind === 'cross' ? junctionSigns(map, tile) : [])),
    ...walkerSigns(map),
    ...tunnelSigns(map),
    ...livingZoneSigns(map),
    ...hillSigns(map),
    ...oneWaySigns(map),
    ...speedSigns(map),
  ];
  for (const { cell, sign } of auto) add(cell, sign);
  cache.set(map, merged);
  return merged;
}
