// The everyday places round the corner from the street: a yard between blocks of flats, a row of
// garages and a covered car park with pillars. All use the same entrance as the open car park.
import { carPark, ENTRANCE, LOT, type CarPark } from './lots';
import type { Area, Bay, ParkingLot, Roof, Solid, SolidKind } from './types';

type Place = Pick<ParkingLot, 'asphalt' | 'bays' | 'trees'> & { solids: Solid[] };

const EAST = Math.PI / 2;
const WALL_M = 0.3;

function box(area: Area, kind: SolidKind, height: number, paint?: string): Solid {
  return { ...area, kind, height, paint };
}

/** `length` metres of low fence on the left of the lane, north of the entrance. */
function leftFence(toZ: number): Solid {
  const minX = LOT.minX - 0.1;
  return box({ minX, maxX: LOT.minX + 0.1, minZ: toZ, maxZ: ENTRANCE.minZ - 0.6 }, 'fence', 0.9);
}

const YARD = { laneTo: 14, spaces: 8, width: 2.6, length: 5 };

/** A yard: a narrow lane, unpainted spaces along its right side and rubbish bins at their end. */
export function yard(): Place {
  const { laneTo, spaces, width, length } = YARD;
  const endZ = LOT.rowsFromZ - width * spaces;
  const minZ = endZ - 6;
  const bin = (i: number) =>
    box(
      {
        minX: laneTo + 2.6,
        maxX: laneTo + 3.9,
        minZ: endZ - 1.5 - i * 1.7,
        maxZ: endZ - 0.2 - i * 1.7,
      },
      'bin',
      1.25,
    );
  return {
    asphalt: [{ minX: LOT.minX, maxX: laneTo + length, minZ, maxZ: LOT.maxZ }, ENTRANCE],
    bays: Array.from({ length: spaces }, (_, i) => ({
      width,
      length,
      marking: 'none' as const,
      x: laneTo + length / 2,
      z: LOT.rowsFromZ - width * (i + 0.5),
      heading: EAST,
    })),
    solids: [leftFence(minZ + 1), bin(0), bin(1), bin(2)],
    trees: [-15, -22, -29, -36].map((z) => ({ x: laneTo + length + 2.4, z })),
  };
}

const GARAGE = { mouthX: 16.5, count: 7, pitch: 3.2, depth: 5.6, height: 2.5, wall: 0.2 };
const DOOR = { width: 2.7, thick: 0.12 };
const DOOR_PAINTS = ['#4f6f52', '#7a4a32', '#46627f', '#8a8d90', '#5b4a63', '#6f7d45', '#7d3b38'];

/** A row of brick garages on the right of a lane; only garage `open` has its door open. */
export function garageRow(open: number): Place & { roof: Roof } {
  const { mouthX, count, pitch, depth, height, wall } = GARAGE;
  const backX = mouthX + depth;
  const topZ = LOT.rowsFromZ;
  const minZ = topZ - pitch * count;
  const centreZ = (i: number) => topZ - pitch * (i + 0.5);
  const between = Array.from({ length: count + 1 }, (_, i) => {
    const z = topZ - pitch * i;
    return box(
      { minX: mouthX, maxX: backX, minZ: z - wall / 2, maxZ: z + wall / 2 },
      'garage',
      height,
    );
  });
  // The brick either side of every door, so the mouth is narrower than the garage.
  const jambs = Array.from({ length: count }, (_, i) => centreZ(i)).flatMap((centre) =>
    [-1, 1].map((side) => {
      const [a, b] = [(side * DOOR.width) / 2, (side * pitch) / 2].map((off) => centre + off);
      const span = { minZ: Math.min(a, b), maxZ: Math.max(a, b) };
      return box({ minX: mouthX, maxX: mouthX + wall, ...span }, 'garage', height);
    }),
  );
  const doors = Array.from({ length: count }, (_, i) => i)
    .filter((i) => i !== open)
    .map((i) =>
      box(
        {
          minX: mouthX - DOOR.thick / 2,
          maxX: mouthX + DOOR.thick / 2,
          minZ: centreZ(i) - DOOR.width / 2,
          maxZ: centreZ(i) + DOOR.width / 2,
        },
        'door',
        height - 0.3,
        DOOR_PAINTS[i % DOOR_PAINTS.length],
      ),
    );
  return {
    asphalt: [{ minX: LOT.minX, maxX: backX, minZ: minZ - 4, maxZ: LOT.maxZ }, ENTRANCE],
    bays: Array.from({ length: count }, (_, i): Bay => ({
      width: pitch - wall - 0.1,
      length: depth - 0.3,
      marking: 'none',
      x: mouthX + depth / 2,
      z: centreZ(i),
      heading: EAST,
    })),
    solids: [
      ...between,
      ...jambs,
      ...doors,
      box({ minX: backX - wall, maxX: backX, minZ, maxZ: topZ }, 'garage', height),
      leftFence(minZ - 3),
    ],
    roof: { minX: mouthX - 0.35, maxX: backX + 0.2, minZ: minZ - 0.2, maxZ: topZ + 0.2, height },
    trees: [10, 16].map((x) => ({ x, z: minZ - 6.4 })),
  };
}

const PILLAR = { half: 0.2, setBack: 0.75, every: 3 };
const COVER_HEIGHT_M = 3.4;

/** The open car park under a slab: walls all round, a pillar between every third pair of bays. */
export function coveredPark(): CarPark & { solids: Solid[]; roof: Roof } {
  const lot = carPark(EAST, -42.5);
  const [{ minX, maxX, minZ, maxZ }] = lot.asphalt;
  const wall = (area: Area) => box(area, 'wall', COVER_HEIGHT_M);
  const rowEnds = [
    lot.aisleX - LOT.aisle / 2 - PILLAR.setBack,
    lot.aisleX + LOT.aisle / 2 + PILLAR.setBack,
  ];
  const pillars = rowEnds.flatMap((x) =>
    Array.from({ length: Math.floor(lot.perRow / PILLAR.every) + 1 }, (_, i) => {
      const z = LOT.rowsFromZ - lot.bays[0].width * PILLAR.every * i;
      const { half } = PILLAR;
      const area = { minX: x - half, maxX: x + half, minZ: z - half, maxZ: z + half };
      return box(area, 'pillar', COVER_HEIGHT_M);
    }),
  );
  return {
    ...lot,
    trees: [],
    solids: [
      ...pillars,
      wall({ minX: maxX, maxX: maxX + WALL_M, minZ, maxZ }),
      wall({ minX, maxX, minZ: minZ - WALL_M, maxZ: minZ }),
      wall({ minX, maxX, minZ: maxZ, maxZ: maxZ + WALL_M }),
      wall({ minX: minX - WALL_M, maxX: minX, minZ, maxZ: ENTRANCE.minZ }),
      wall({ minX: minX - WALL_M, maxX: minX, minZ: ENTRANCE.maxZ, maxZ }),
    ],
    roof: {
      minX: minX - WALL_M,
      maxX: maxX + WALL_M,
      minZ: minZ - WALL_M,
      maxZ: maxZ + WALL_M,
      height: COVER_HEIGHT_M,
      lamps: true,
    },
  };
}

/** Driving out of a car park: the car is inside its entrance, facing the street. */
export const WAY_OUT: Bay = {
  x: (ENTRANCE.minX + ENTRANCE.maxX) / 2,
  z: (ENTRANCE.minZ + ENTRANCE.maxZ) / 2,
  heading: -EAST,
  width: ENTRANCE.maxZ - ENTRANCE.minZ,
  length: ENTRANCE.maxX - ENTRANCE.minX,
};
