// What the engine under the bonnet is doing, for the car's sound and the dashboard. It only
// follows the drive: the physics (vehicle.ts) is the same for every car. Pure logic, no React.

export type PowertrainKind = 'hybrid' | 'petrol';

export type Powertrain = {
  engineOn: boolean;
  rpm: number;
  gear: number | null; // null = no gears to show (hybrid)
  idleSeconds: number; // how long a hybrid's engine has had nothing to do
};

type Drive = { speedMs: number; throttle: number };

export const START_POWERTRAIN: Powertrain = { engineOn: false, rpm: 0, gear: null, idleSeconds: 0 };

const HYBRID = {
  pullN: 4000, // full pedal at low speed
  maxKw: 60,
  startKw: 12, // the electric motor alone covers less than this
  stopKw: 4,
  stopAfter: 0.8, // seconds without work before the engine stops
  electricTopMs: 70 / 3.6,
  lowRpm: 1200,
  highRpm: 4500,
  offRpm: -300, // aims below zero, so a stopping engine comes to a clean stop
};

const PETROL = {
  gears: [3.5, 2, 1.4, 1, 0.75, 0.6],
  rpmPerMs: 120, // engine rpm per m/s in a 1:1 gear
  idleRpm: 750,
  redlineRpm: 6200,
};

/** Moves `current` toward `target`; `seconds` is how long most of the change takes. */
function ease(current: number, target: number, seconds: number, dt: number): number {
  return target + (current - target) * Math.exp(-dt / seconds);
}

/** Electric at low power; the engine joins for power or speed and holds one steady, gearless note. */
function stepHybrid(state: Powertrain, { speedMs, throttle }: Drive, dt: number): Powertrain {
  const powerKw = throttle * Math.min(HYBRID.maxKw, (HYBRID.pullN * speedMs) / 1000);
  const isFast = speedMs > HYBRID.electricTopMs;
  const idleSeconds = isFast || powerKw > HYBRID.stopKw ? 0 : state.idleSeconds + dt;
  const engineOn = state.engineOn
    ? idleSeconds < HYBRID.stopAfter
    : isFast || powerKw > HYBRID.startKw;
  const load = powerKw / HYBRID.maxKw;
  const runningRpm = HYBRID.lowRpm + (HYBRID.highRpm - HYBRID.lowRpm) * load;
  const rpm = Math.max(0, ease(state.rpm, engineOn ? runningRpm : HYBRID.offRpm, 0.35, dt));
  return { engineOn, rpm, gear: null, idleSeconds };
}

/** An automatic that changes up early on a light pedal and late on a heavy one. */
function stepPetrol(state: Powertrain, { speedMs, throttle }: Drive, dt: number): Powertrain {
  const rpmIn = (gear: number) => speedMs * PETROL.rpmPerMs * PETROL.gears[gear - 1];
  let gear = state.gear ?? 1;
  if (rpmIn(gear) > 2000 + throttle * 3000 && gear < PETROL.gears.length) gear += 1;
  else if (rpmIn(gear) < 1000 + throttle * 1200 && gear > 1) gear -= 1;
  const pullingAway = PETROL.idleRpm + throttle * 900; // the torque converter slips from a stop
  const target = Math.min(PETROL.redlineRpm, Math.max(pullingAway, rpmIn(gear)));
  return { engineOn: true, rpm: ease(state.rpm, target, 0.15, dt), gear, idleSeconds: 0 };
}

export function stepPowertrain(
  state: Powertrain,
  kind: PowertrainKind,
  drive: Drive,
  dt: number,
): Powertrain {
  return kind === 'hybrid' ? stepHybrid(state, drive, dt) : stepPetrol(state, drive, dt);
}
