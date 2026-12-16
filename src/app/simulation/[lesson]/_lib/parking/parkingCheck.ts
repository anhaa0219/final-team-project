// Is the car properly parked? Pure geometry, shared by the judge and the parking display.
import type { Bay, Pose, Spot } from '@/lib/simLevels/parking/types';

/** The drawn car seen from above; it must fit between the lines. */
export const CAR_SIZE = { halfWidth: 0.95, halfLength: 2.15 };
const LINE_TOLERANCE_M = 0.05;
const STRAIGHT_RAD = (7 * Math.PI) / 180;

export type ParkingCheck = {
  isInside: boolean; // every corner between the lines
  isStraight: boolean;
  isRightWay: boolean; // nose in or nose out, as the level asks
};

/** The corners of a car standing at `pose`. */
export function carCorners({ x, z, heading }: Pose): Spot[] {
  const [sin, cos] = [Math.sin(heading), Math.cos(heading)];
  return [
    [1, -1],
    [1, 1],
    [-1, 1],
    [-1, -1],
  ].map(([front, right]) => {
    const ahead = front * CAR_SIZE.halfLength;
    const side = right * CAR_SIZE.halfWidth;
    return { x: x + sin * ahead + cos * side, z: z - cos * ahead + sin * side };
  });
}

function isWithin(bay: Bay, { x, z }: Spot): boolean {
  const [dx, dz] = [x - bay.x, z - bay.z];
  const [sin, cos] = [Math.sin(bay.heading), Math.cos(bay.heading)];
  const along = Math.abs(dx * sin - dz * cos);
  const across = Math.abs(dx * cos + dz * sin);
  return along <= bay.length / 2 + LINE_TOLERANCE_M && across <= bay.width / 2 + LINE_TOLERANCE_M;
}

export function checkParking(car: Pose, bay: Bay, noseOut = false): ParkingCheck {
  const turned = car.heading - bay.heading;
  return {
    isInside: carCorners(car).every((corner) => isWithin(bay, corner)),
    isStraight: Math.abs(Math.sin(turned)) <= Math.sin(STRAIGHT_RAD),
    isRightWay: noseOut ? Math.cos(turned) < 0 : Math.cos(turned) > 0,
  };
}

export function isParked({ isInside, isStraight, isRightWay }: ParkingCheck): boolean {
  return isInside && isStraight && isRightWay;
}
