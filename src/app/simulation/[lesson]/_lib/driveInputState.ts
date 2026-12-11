import type { CabinKey } from './cabin';
import type { DriveInput } from './vehicle';

type TouchInput = { steer: number; throttle: number; brake: number };
type SmoothedInput = { steer: number; throttle: number; brake: number };

const STEER_SPEED = 1.1;
const RETURN_SPEED = 2.8;
const PEDAL_SPEED = 4;
const CABIN_KEYS: Record<string, CabinKey> = {
  KeyQ: 'signalLeft',
  KeyE: 'signalRight',
  KeyH: 'hazard',
  KeyL: 'lights',
  KeyB: 'belt',
};

function approach(current: number, target: number, maxDelta: number): number {
  return current + Math.max(-maxDelta, Math.min(maxDelta, target - current));
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function createDriveInputState() {
  const keys = new Set<string>();
  const touch: TouchInput = { steer: 0, throttle: 0, brake: 0 };
  const smooth: SmoothedInput = { steer: 0, throttle: 0, brake: 0 };
  let reverseToggle = false;
  let currentGamepad: DriveInput | null = null;
  const cabinKeys: CabinKey[] = [];
  const held = (...codes: string[]) => codes.some((code) => keys.has(code));
  const throttleTarget = (gamepad: DriveInput | null) =>
    Math.max(held('KeyW', 'ArrowUp') ? 1 : 0, touch.throttle, gamepad?.throttle ?? 0);
  const brakeTarget = (gamepad: DriveInput | null) =>
    Math.max(held('KeyS', 'ArrowDown') ? 1 : 0, touch.brake, gamepad?.brake ?? 0);
  const syncPedalOutput = () => {
    const throttle = throttleTarget(currentGamepad);
    const brake = brakeTarget(currentGamepad);
    smooth.throttle = throttle > 0 && brake > 0 ? 0 : throttle;
    smooth.brake = brake;
  };

  const clearTouchInput = () => {
    touch.steer = 0;
    touch.throttle = 0;
    touch.brake = 0;
  };

  return {
    keyDown(code: string, repeated: boolean) {
      if (code === 'KeyR' && !repeated) reverseToggle = true;
      const cabinKey = CABIN_KEYS[code];
      if (cabinKey && !repeated) cabinKeys.push(cabinKey);
      keys.add(code);
    },
    keyUp(code: string) {
      keys.delete(code);
    },
    read(dt: number, gamepad: DriveInput | null = null): DriveInput {
      currentGamepad = gamepad;
      const keySteer = (held('KeyD', 'ArrowRight') ? 1 : 0) - (held('KeyA', 'ArrowLeft') ? 1 : 0);
      const steerTarget = clamp(keySteer + touch.steer + (gamepad?.steer ?? 0), -1, 1);
      const currentThrottleTarget = throttleTarget(gamepad);
      const currentBrakeTarget = brakeTarget(gamepad);
      const steerRate = steerTarget === 0 && touch.steer === 0 ? RETURN_SPEED : STEER_SPEED;
      smooth.steer = approach(smooth.steer, steerTarget, steerRate * dt);
      smooth.throttle = approach(
        smooth.throttle,
        currentThrottleTarget > 0 && currentBrakeTarget > 0 ? 0 : currentThrottleTarget,
        PEDAL_SPEED * dt,
      );
      smooth.brake = approach(smooth.brake, currentBrakeTarget, PEDAL_SPEED * dt);
      return {
        ...smooth,
        handbrake: Boolean(gamepad?.handbrake || held('Space')),
      };
    },
    consumeReverseToggle() {
      const wanted = reverseToggle;
      reverseToggle = false;
      return wanted;
    },
    consumeCabinKeys() {
      return cabinKeys.splice(0);
    },
    queueCabinKey(key: CabinKey) {
      cabinKeys.push(key);
    },
    setTouchSteer(value: number) {
      touch.steer = clamp(value, -1, 1);
    },
    setTouchThrottle(active: boolean) {
      touch.throttle = active ? 1 : 0;
      if (!active) syncPedalOutput();
    },
    setTouchBrake(active: boolean) {
      touch.brake = active ? 1 : 0;
      if (!active) syncPedalOutput();
    },
    clearTouchInput,
    reset() {
      keys.clear();
      clearTouchInput();
      smooth.steer = 0;
      smooth.throttle = 0;
      smooth.brake = 0;
      reverseToggle = false;
      cabinKeys.length = 0;
    },
  };
}
