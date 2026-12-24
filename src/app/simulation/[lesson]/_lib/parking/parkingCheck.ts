// Is the car properly parked, or out of its space? Pure geometry, shared by the judge and the
// parking display.
import type { Bay, Facing, ParkingTask, Pose, Spot } from '@/lib/simLevels/parking/types';

/** The drawn car seen from above; it must fit between the lines. */
export const CAR_SIZE = { halfWidth: 0.95, halfLength: 2.15 };
const LINE_TOLERANCE_M = 0.05;
const STRAIGHT_RAD = (7 * Math.PI) / 180;
const LEAVING_RAD = (35 * Math.PI) / 180; // driving out: roughly facing the way out is enough

export type ParkingCheck = {
  isInside: boolean; // every corner between the lines (driving out: the car is in the green area)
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

export function isWithin(bay: Bay, { x, z }: Spot): boolean {
  const [dx, dz] = [x - bay.x, z - bay.z];
  const [sin, cos] = [Math.sin(bay.heading), Math.cos(bay.heading)];
  const along = Math.abs(dx * sin - dz * cos);
  const across = Math.abs(dx * cos + dz * sin);
  return along <= bay.length / 2 + LINE_TOLERANCE_M && across <= bay.width / 2 + LINE_TOLERANCE_M;
}

function isFacing(turned: number, facing: Facing): boolean {
  if (facing === 'any') return true;
  return facing === 'out' ? Math.cos(turned) < 0 : Math.cos(turned) > 0;
}

export function checkParking(car: Pose, bay: Bay, facing: Facing): ParkingCheck {
  const turned = car.heading - bay.heading;
  return {
    isInside: carCorners(car).every((corner) => isWithin(bay, corner)),
    isStraight: Math.abs(Math.sin(turned)) <= Math.sin(STRAIGHT_RAD),
    isRightWay: isFacing(turned, facing),
  };
}

/** The places a task ends in: any one of the spaces, or the way out. */
export function taskBays(task: ParkingTask): Bay[] {
  return task.kind === 'park' ? task.into : [task.to];
}

/** How far the car is with a task, judged at the nearest place it may end in. */
export function checkTask(car: Pose, task: ParkingTask): ParkingCheck {
  if (task.kind === 'leave') {
    return {
      isInside: isWithin(task.to, car),
      isStraight: Math.cos(car.heading - task.to.heading) >= Math.cos(LEAVING_RAD),
      isRightWay: true,
    };
  }
  const away = (bay: Bay) => Math.hypot(bay.x - car.x, bay.z - car.z);
  const nearest = task.into.reduce((best, bay) => (away(bay) < away(best) ? bay : best));
  return checkParking(car, nearest, task.facing);
}

export function isParked({ isInside, isStraight, isRightWay }: ParkingCheck): boolean {
  return isInside && isStraight && isRightWay;
}
