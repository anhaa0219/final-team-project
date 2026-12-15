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

/**
 * The tilt that steers, from `deviceorientation` angles and `screen.orientation.angle`:
 * portrait rolls left/right (gamma); landscape turns like a wheel (±beta).
 */
export function tiltDegrees(beta: number, gamma: number, screenAngle: number): number {
  const angle = ((screenAngle % 360) + 360) % 360;
  if (angle === 90) return beta;
  if (angle === 270) return -beta;
  if (angle === 180) return -gamma;
  return gamma;
}

/** Tilt (relative to where the player held the phone at the start) → steering -1..1. */
export function tiltSteer(degrees: number, neutralDegrees: number): number {
  const offset = degrees - neutralDegrees;
  if (Math.abs(offset) < TILT_DEAD_ZONE) return 0;
  const strength = (Math.abs(offset) - TILT_DEAD_ZONE) / (TILT_FULL_LOCK - TILT_DEAD_ZONE);
  return clamp(Math.sign(offset) * strength, -1, 1);
}
