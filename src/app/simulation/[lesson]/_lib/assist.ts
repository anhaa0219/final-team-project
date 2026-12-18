// Driving help for phones: "Авто хурд" (gentle auto-accelerate) and tilt steering. Pure maths.

const CRUISE_MAX_KMH = 40;
const CRUISE_MIN_KMH = 15;
const TILT_DEAD_ZONE = 3; // degrees of tilt that do nothing, so a resting hand drives straight
const TILT_FULL_LOCK = 25; // degrees for full steering

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** The speed "Авто хурд" settles at: 10 under the limit, never above 40 km/h. */
export function cruiseTarget(limitKmh: number): number {
  return clamp(limitKmh - 10, CRUISE_MIN_KMH, CRUISE_MAX_KMH);
}

/** Gentle gas towards the target; none at or above it. */
export function cruiseThrottle(speedKmh: number, targetKmh: number): number {
  return clamp((targetKmh - speedKmh) / 8, 0, 0.6);
}

const RADIANS = Math.PI / 180;
const CENTRE_SAMPLES = 5; // readings averaged into "straight ahead"
export const ROTATE_SETTLE_MS = 600; // the screen is still turning this long after a rotation

/**
 * The tilt that steers, from `deviceorientation` angles and `screen.orientation.angle`: how far
 * the screen's left-right edge leans from level, in degrees (right edge down = positive). Read from
 * gravity in the screen plane, so it stays smooth where raw beta / gamma jump: an upright phone
 * (gamma swings wildly) and a landscape screen passing upright (beta flips by 180°).
 */
export function tiltDegrees(beta: number, gamma: number, screenAngle: number): number {
  const upX = -Math.cos(beta * RADIANS) * Math.sin(gamma * RADIANS); // "up" in phone axes
  const upY = Math.sin(beta * RADIANS);
  const angle = screenAngle * RADIANS;
  const upRight = upX * Math.cos(angle) - upY * Math.sin(angle); // along the screen's left-right
  return Math.asin(clamp(-upRight, -1, 1)) / RADIANS;
}

/** Tilt (relative to where the player held the phone at the start) → steering -1..1. */
export function tiltSteer(degrees: number, neutralDegrees: number): number {
  const offset = degrees - neutralDegrees;
  if (Math.abs(offset) < TILT_DEAD_ZONE) return 0;
  const strength = (Math.abs(offset) - TILT_DEAD_ZONE) / (TILT_FULL_LOCK - TILT_DEAD_ZONE);
  return clamp(Math.sign(offset) * strength, -1, 1);
}

/** Where "straight" is: learnt from the first readings after a start, a recentre or a turn. */
export type TiltCentre = { neutral: number | null; samples: number[]; readyAtMs: number };

export function newTiltCentre(nowMs: number, settleMs = 0): TiltCentre {
  return { neutral: null, samples: [], readyAtMs: nowMs + settleMs };
}

/** One reading in: the next centre and the steering -1..1 (0 while settling or learning). */
export function readTilt(centre: TiltCentre, degrees: number, nowMs: number) {
  if (nowMs < centre.readyAtMs) return { centre, steer: 0 };
  if (centre.neutral !== null) return { centre, steer: tiltSteer(degrees, centre.neutral) };
  const samples = [...centre.samples, degrees];
  if (samples.length < CENTRE_SAMPLES) return { centre: { ...centre, samples }, steer: 0 };
  const neutral = samples.reduce((sum, value) => sum + value, 0) / samples.length;
  return { centre: { ...centre, samples, neutral }, steer: tiltSteer(degrees, neutral) };
}
