import { Quaternion, Vector3, type Object3D } from 'three';
import type { PreparedCar } from '@/components/scene/carModel';
import { rollWheels } from '@/components/scene/carWheels';
import type { Session } from './session';
import { STEERING_RATIO } from './vehicle';

const HAND_FOLLOW_LIMIT = 0.9; // hands ride the wheel ~50°, then it slides through them
const COLUMN_AXIS = new Vector3(0, 1, 0);
const turn = new Quaternion();

/** Turns the steering wheel (and the hands on it), steers the front wheels and rolls all four. */
export function animateCar(
  car: PreparedCar,
  session: Session,
  delta: number,
  handsPivot: Object3D | null,
) {
  const { wheelAngle, vLong } = session.car;
  rollWheels(car, wheelAngle, vLong * delta);
  // Column axis points at the driver; turning right is clockwise from the seat.
  const wheelTurn = -wheelAngle * STEERING_RATIO;
  car.steering.quaternion
    .copy(car.steeringRest)
    .multiply(turn.setFromAxisAngle(COLUMN_AXIS, wheelTurn));
  const handTurn = Math.max(-HAND_FOLLOW_LIMIT, Math.min(HAND_FOLLOW_LIMIT, wheelTurn));
  handsPivot?.quaternion.setFromAxisAngle(COLUMN_AXIS, handTurn);
}
