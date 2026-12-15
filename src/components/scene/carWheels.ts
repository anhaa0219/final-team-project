import { Quaternion, Vector3, type Object3D } from 'three';

export const TYRE_RADIUS = 0.361;

export type WheelPart = {
  node: Object3D;
  rest: Quaternion;
  spinAxis: Vector3; // axle, in the wheel's own frame
  steerAxis: Vector3; // world up, in the wheel parent's frame
  isFront: boolean;
};

export type RollingWheels = { wheels: WheelPart[]; spin: number; tyreRadius?: number };

/** Finds how a wheel node can spin about its axle and steer about the vertical. */
export function wheelPart(node: Object3D, isFront: boolean): WheelPart {
  const parentInverse = new Quaternion();
  node.parent?.getWorldQuaternion(parentInverse);
  parentInverse.invert();
  // The model ships with its front wheels turned (showroom pose). Straighten every wheel so its
  // own axle (local x) lines up with the car's axle; this removes the baked steer and camber.
  const carAxle = new Vector3(1, 0, 0).applyQuaternion(parentInverse).normalize();
  const ownAxle = new Vector3(1, 0, 0).applyQuaternion(node.quaternion);
  const rest = new Quaternion().setFromUnitVectors(ownAxle, carAxle).multiply(node.quaternion);
  return {
    node,
    rest,
    spinAxis: new Vector3(1, 0, 0),
    steerAxis: new Vector3(0, 1, 0).applyQuaternion(parentInverse).normalize(),
    isFront,
  };
}

const scratch = { steer: new Quaternion(), spin: new Quaternion() };

/**
 * Rolls every wheel by `metres` travelled and turns the front ones to `frontAngle` (radians,
 * positive = right turn, as in the vehicle model). Rolling forward is a negative turn about the
 * +x axle: the top of the tyre moves toward -z, the car's front.
 */
export function rollWheels(car: RollingWheels, frontAngle: number, metres: number) {
  car.spin = (car.spin - metres / (car.tyreRadius ?? TYRE_RADIUS)) % (Math.PI * 2);
  car.wheels.forEach((wheel) => {
    scratch.spin.setFromAxisAngle(wheel.spinAxis, car.spin);
    scratch.steer.setFromAxisAngle(wheel.steerAxis, wheel.isFront ? -frontAngle : 0);
    wheel.node.quaternion.copy(scratch.steer).multiply(wheel.rest).multiply(scratch.spin);
  });
}
