// Dynamic bicycle-model car. SI units: metres, seconds, kilograms, radians.
// World (three.js): +x is right, heading 0 faces -z, positive heading turns right (clockwise
// seen from above). A mesh showing the car uses rotation.y = -heading.

export type DriveInput = { throttle: number; brake: number; steer: number; handbrake: boolean };

export type VehicleState = {
  x: number;
  z: number;
  heading: number;
  vLong: number; // forward speed in the car frame
  vLat: number; // sideways speed in the car frame (+ = right)
  yawRate: number;
  wheelAngle: number; // front wheel angle (+ = right)
  gear: number; // -1 reverse, 1..5 forward
  rpm: number;
};

const CAR = {
  mass: 1350,
  inertia: 2200,
  cgToFront: 1.15,
  cgToRear: 1.45,
  stiffFront: 85000, // N/rad
  stiffRear: 95000,
  grip: 1.0, // dry asphalt
  wheelRadius: 0.31,
  gears: [3.6, 2.1, 1.4, 1.0, 0.8],
  reverseGear: 3.4,
  finalDrive: 3.9,
  drivetrainEff: 0.88,
  maxWheelAngle: 0.6,
  steerRate: 2.2, // rad/s the wheels can turn
  dragCoef: 0.42, // 0.5 * rho * Cd * A
  rollCoef: 13,
  maxBrake: 12500,
  idleRpm: 850,
  redlineRpm: 6200,
};

export const STEERING_RATIO = 15;
const G = 9.81;

export function createVehicle(x = 0, z = 0, heading = 0): VehicleState {
  return { x, z, heading, vLong: 0, vLat: 0, yawRate: 0, wheelAngle: 0, gear: 1, rpm: CAR.idleRpm };
}

function engineTorque(rpm: number): number {
  // Simple 1.8 L petrol curve: ~175 Nm peak around 4000 rpm.
  const t = (rpm - 4000) / 3200;
  return Math.max(60, 175 * (1 - t * t));
}

function gearRatio(gear: number): number {
  return gear < 0 ? CAR.reverseGear : CAR.gears[gear - 1];
}

function wheelRpm(speed: number): number {
  return (Math.abs(speed) / CAR.wheelRadius) * (60 / (2 * Math.PI));
}

function shiftGear(state: VehicleState): number {
  if (state.gear < 0) return -1;
  const rpm = wheelRpm(state.vLong) * gearRatio(state.gear) * CAR.finalDrive;
  if (rpm > 5600 && state.gear < CAR.gears.length) return state.gear + 1;
  if (rpm < 1700 && state.gear > 1) return state.gear - 1;
  return state.gear;
}

/** Switch between drive and reverse. Only works when the car is (almost) stopped. */
export function selectDirection(state: VehicleState, reverse: boolean): VehicleState {
  if (Math.abs(state.vLong) > 0.3) return state;
  return { ...state, vLong: 0, gear: reverse ? -1 : 1 };
}

function tireForce(slipAngle: number, stiffness: number, load: number): number {
  const linear = -stiffness * slipAngle;
  const limit = CAR.grip * load;
  return Math.max(-limit, Math.min(limit, linear));
}

export function stepVehicle(state: VehicleState, input: DriveInput, dt: number): VehicleState {
  const s = { ...state, gear: shiftGear(state) };
  // Speed-sensitive steering: full lock when parking, a few degrees at highway speed.
  const speedFactor = 1 / (1 + (s.vLong / 10) ** 2);
  const targetAngle = input.steer * CAR.maxWheelAngle * speedFactor;
  const maxTurn = CAR.steerRate * dt;
  s.wheelAngle += Math.max(-maxTurn, Math.min(maxTurn, targetAngle - s.wheelAngle));

  const ratio = gearRatio(s.gear) * CAR.finalDrive;
  s.rpm = Math.min(CAR.redlineRpm, Math.max(CAR.idleRpm, wheelRpm(s.vLong) * ratio));
  const direction = s.gear < 0 ? -1 : 1;
  const engine =
    (input.throttle * engineTorque(s.rpm) * ratio * CAR.drivetrainEff) / CAR.wheelRadius;
  const tractionLimit = CAR.grip * CAR.mass * G * 0.55;
  const drive = direction * Math.min(engine, tractionLimit) * (s.rpm >= CAR.redlineRpm ? 0 : 1);

  const sign = Math.sign(s.vLong);
  const brakeForce = (input.brake * CAR.maxBrake + (input.handbrake ? 6000 : 0)) * sign;
  const resist = CAR.dragCoef * s.vLong * Math.abs(s.vLong) + CAR.rollCoef * s.vLong;
  const accelLong = (drive - brakeForce - resist) / CAR.mass + s.vLat * s.yawRate;

  const speed = Math.abs(s.vLong);
  const nextLong = s.vLong + accelLong * dt;
  // Brakes stop the car, they never push it backwards.
  s.vLong = Math.sign(nextLong) !== sign && sign !== 0 && drive * sign <= 0 ? 0 : nextLong;

  if (speed < 2.5) {
    // Low speed: kinematic model (tire slip maths is unstable near zero speed).
    s.yawRate = (s.vLong * Math.tan(s.wheelAngle)) / (CAR.cgToFront + CAR.cgToRear);
    s.vLat = s.yawRate * CAR.cgToRear;
  } else {
    const loadFront = (CAR.mass * G * CAR.cgToRear) / (CAR.cgToFront + CAR.cgToRear);
    const loadRear = CAR.mass * G - loadFront;
    const slipFront = Math.atan2(s.vLat + s.yawRate * CAR.cgToFront, speed) - s.wheelAngle * sign;
    const slipRear = Math.atan2(s.vLat - s.yawRate * CAR.cgToRear, speed);
    const rearGrip = input.handbrake ? 0.35 : 1;
    const fFront = tireForce(slipFront, CAR.stiffFront, loadFront);
    const fRear = tireForce(slipRear, CAR.stiffRear, loadRear * rearGrip);
    const accelLat = (fFront * Math.cos(s.wheelAngle) + fRear) / CAR.mass - s.vLong * s.yawRate;
    const yawAccel =
      (CAR.cgToFront * fFront * Math.cos(s.wheelAngle) - CAR.cgToRear * fRear) / CAR.inertia;
    s.vLat += accelLat * dt;
    s.yawRate += yawAccel * dt;
  }

  s.heading += s.yawRate * dt;
  const sin = Math.sin(s.heading);
  const cos = Math.cos(s.heading);
  s.x += (s.vLong * sin + s.vLat * cos) * dt;
  s.z += (-s.vLong * cos + s.vLat * sin) * dt;
  return s;
}

/** Speed in km/h, always positive. */
export function speedKmh(state: VehicleState): number {
  return Math.hypot(state.vLong, state.vLat) * 3.6;
}
