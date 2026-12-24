// Lays out the two plain places the parking levels use: a car park beside the street, and spaces
// along the kerb. Yards, garages and covered car parks are in places.ts.
import type { Area, Bay, ParkingLot, Spot } from './types';

const BAY = { width: 2.5, length: 5 };
const KERB_BAY = { width: 2.5, length: 6.5 };
const ROAD_EDGE_X = 3.5;

// The car park: an aisle running north with a row of bays on each side.
export const LOT = { minX: 8, maxZ: -12, rowsFromZ: -20, rowsToZ: -45, aisle: 7 };
export const ENTRANCE: Area = { minX: ROAD_EDGE_X, maxX: LOT.minX, minZ: -19, maxZ: -13 };
const PAST_ROWS_M = 4; // room behind the last bay
const TREE_GAP_M = 6;

export type CarPark = Pick<ParkingLot, 'asphalt' | 'bays' | 'trees'> & {
  aisleX: number;
  perRow: number; // bays 0 … perRow-1 are on the right, then the left row, both from the south
};

/** `angle`: how far a bay turns from the aisle, 90° = straight across it. `rowsToZ`: the far end. */
export function carPark(angle: number, rowsToZ = LOT.rowsToZ): CarPark {
  const depth = BAY.length * Math.sin(angle) + BAY.width * Math.cos(angle);
  const pitch = BAY.width / Math.sin(angle);
  const perRow = Math.floor((LOT.rowsFromZ - rowsToZ) / pitch);
  const leftMouth = LOT.minX + depth;
  const rightMouth = leftMouth + LOT.aisle;
  const maxX = rightMouth + depth;
  const minZ = rowsToZ - PAST_ROWS_M;
  const row = (x: number, heading: number): Bay[] =>
    Array.from({ length: perRow }, (_, i) => ({
      ...BAY,
      x,
      z: LOT.rowsFromZ - pitch * (i + 0.5),
      heading,
    }));
  return {
    asphalt: [{ minX: LOT.minX, maxX, minZ, maxZ: LOT.maxZ }, ENTRANCE],
    bays: [...row(rightMouth + depth / 2, angle), ...row(leftMouth - depth / 2, -angle)],
    trees: [
      ...line({ x: maxX + 2.4, z: LOT.maxZ - 3 }, { x: 0, z: -TREE_GAP_M }, 6),
      ...line({ x: LOT.minX + 2, z: minZ - 2.4 }, { x: TREE_GAP_M, z: 0 }, 3),
    ],
    aisleX: (leftMouth + rightMouth) / 2,
    perRow,
  };
}

/** `count` spaces in a lay-by along the right-hand kerb, the first one starting at `fromZ`. */
export function kerbSpaces(
  fromZ: number,
  count: number,
  length = KERB_BAY.length,
): Pick<ParkingLot, 'asphalt' | 'bays'> {
  const { width } = KERB_BAY;
  return {
    asphalt: [
      {
        minX: ROAD_EDGE_X,
        maxX: ROAD_EDGE_X + width,
        minZ: fromZ - length * count,
        maxZ: fromZ,
      },
    ],
    bays: Array.from({ length: count }, (_, i) => ({
      width,
      length,
      marking: 'box' as const,
      x: ROAD_EDGE_X + width / 2,
      z: fromZ - length * (i + 0.5),
      heading: 0,
    })),
  };
}

function line(from: Spot, step: Spot, count: number): Spot[] {
  return Array.from({ length: count }, (_, i) => ({
    x: from.x + step.x * i,
    z: from.z + step.z * i,
  }));
}
