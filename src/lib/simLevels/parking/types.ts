// A car park as plain data, in world metres: +x right, −z ahead, heading 0 faces −z and grows
// clockwise (like the car model).

export type Spot = { x: number; z: number };
export type Pose = Spot & { heading: number };
export type Area = { minX: number; maxX: number; minZ: number; maxZ: number };

/** Painted lines: along both sides (default), round all four sides, or none (a yard, a garage). */
export type BayMarking = 'sides' | 'box' | 'none';

/** A space: its centre, the way a car parked nose-in faces, and its size. */
export type Bay = Pose & { width: number; length: number; marking?: BayMarking };

/** Which way the parked car must stand: nose in, nose out (backed in), or as the driver likes. */
export type Facing = 'in' | 'out' | 'any';

/** One thing to do. Several run in order. */
export type ParkingTask =
  | {
      kind: 'park';
      into: Bay[]; // any one of these
      facing: Facing;
      isHidden?: boolean; // no green marks: the driver has to find the space
    }
  | { kind: 'leave'; to: Bay }; // drive out until the car stands or rolls inside `to`

/** Something that does not move: hitting it ends the drive. */
export type SolidKind = 'wall' | 'pillar' | 'fence' | 'bin' | 'garage' | 'door';
export type Solid = Area & { kind: SolidKind; height: number; paint?: string };

/** A slab over the cars; `lamps` hangs rows of light under it. */
export type Roof = Area & { height: number; lamps?: boolean };

/** Someone going by, along `path`. They stop for a car already in the way, not for one cutting in. */
export type PasserDef = { kind: 'car' | 'person'; path: Spot[]; kmh: number; delayS: number };

/** A free space where nobody may park, and what a driver who does so is told. */
export type BannedBay = { bay: number; look: 'disabled' | 'hatched'; reason: string };

export type ParkedCar = {
  bay: number;
  noseOut?: boolean;
  shiftM?: number; // badly parked: this far to its bay's right
  turnDeg?: number; // …and turned this much clockwise
};

export type ParkingLot = {
  asphalt: Area[]; // paved beside the road, entrance included
  bays: Bay[];
  tasks: [ParkingTask, ...ParkingTask[]];
  parked: ParkedCar[]; // bays already taken
  banned?: BannedBay[];
  solids?: Solid[];
  roof?: Roof;
  isRoom?: boolean; // the roof stands on walls all round
  passers?: PasserDef[];
  start: Pose;
  guide: Spot[]; // the way in, drawn on the briefing sketch
  trees: Spot[];
};
