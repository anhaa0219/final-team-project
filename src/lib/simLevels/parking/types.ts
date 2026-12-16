// A car park as plain data, in world metres: +x right, −z ahead, heading 0 faces −z and grows
// clockwise (like the car model).

export type Spot = { x: number; z: number };
export type Pose = Spot & { heading: number };
export type Area = { minX: number; maxX: number; minZ: number; maxZ: number };

/** A painted space: its centre, the way a car parked nose-in faces, and its size. */
export type Bay = Pose & { width: number; length: number };

export type ParkingLot = {
  asphalt: Area[]; // paved beside the road, entrance included
  bays: Bay[];
  boxed?: boolean; // lines across the bays' ends too (spaces along the kerb)
  target: number; // index of the bay to park in
  noseOut?: boolean; // the car must be backed in
  parked: Array<{ bay: number; noseOut?: boolean }>; // bays already taken
  start: Pose;
  guide: Spot[]; // the way in, drawn on the briefing sketch
  trees: Spot[];
};
