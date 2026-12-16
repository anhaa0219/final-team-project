// Signs of one-way roads: "Нэг чигийн хөдөлгөөнтэй зам" (5.5) where one starts and its end (5.6)
// where it turns two-way; at a junction "Нэг чигийн зам руу гарах" (5.7) towards a one-way cross
// road, and "Орохыг хориглоно" (3.1) facing anyone who would drive into one against its flow.
import type { SignType } from '@/lib/questions/types';
import type { CrossTile, Dir, RoadTile } from '@/lib/simLevels/types';
import type { PlacedSign, RoadMap } from './buildMap';
import { cellKey, neighbour, opposite, turnTo } from './geometry';

const ARMS: Dir[] = ['n', 'e', 's', 'w'];

function roadAt(map: RoadMap, tile: { at: [number, number] }, dir: Dir): RoadTile | null {
  const next = map.byCell.get(cellKey(neighbour(tile.at, dir)));
  return next?.kind === 'road' ? next : null;
}

function alongRoad(map: RoadMap, tile: RoadTile): PlacedSign[] {
  const dirs: Dir[] = tile.axis === 'ns' ? ['n', 's'] : ['e', 'w'];
  return dirs.flatMap((dir): PlacedSign[] => {
    const before = roadAt(map, tile, opposite(dir));
    if (tile.oneWay === dir && before?.oneWay !== dir) {
      return [{ cell: tile.at, sign: { type: 'oneWay', dir } }];
    }
    if (!tile.oneWay && before?.oneWay === dir) {
      return [{ cell: tile.at, sign: { type: 'endOneWay', dir } }];
    }
    return [];
  });
}

/** The cross road of traffic heading `dir` into `cross`, when both its arms flow one way. */
function crossFlow(map: RoadMap, cross: CrossTile, dir: Dir): Dir | null {
  const left = roadAt(map, cross, turnTo(dir, 'left'));
  const right = roadAt(map, cross, turnTo(dir, 'right'));
  const flows = [left, right].filter((arm) => arm !== null).map((arm) => arm!.oneWay);
  if (flows.length === 0 || flows.some((flow) => flow !== flows[0])) return null;
  return flows[0] ?? null;
}

function atJunction(map: RoadMap, cross: CrossTile): PlacedSign[] {
  return ARMS.flatMap((arm): PlacedSign[] => {
    const signs: PlacedSign[] = [];
    const road = roadAt(map, cross, arm);
    if (road?.oneWay === opposite(arm)) {
      signs.push({ cell: road.at, sign: { type: 'noEntry', dir: arm } });
    }
    const dir = opposite(arm); // traffic coming in along this arm
    const approach = roadAt(map, cross, arm);
    if (!approach || (approach.oneWay && approach.oneWay !== dir)) return signs;
    const flow = crossFlow(map, cross, dir);
    const exit: SignType | null =
      flow === turnTo(dir, 'right')
        ? 'exitOneWayRight'
        : flow === turnTo(dir, 'left')
          ? 'exitOneWayLeft'
          : null;
    if (exit) signs.push({ cell: cross.at, sign: { type: exit, dir } });
    return signs;
  });
}

export function oneWaySigns(map: RoadMap): PlacedSign[] {
  return map.tiles.flatMap((tile) =>
    tile.kind === 'road' ? alongRoad(map, tile) : atJunction(map, tile),
  );
}
