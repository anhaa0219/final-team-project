// A three.js camera keeps its VERTICAL field of view, so the screen's shape decides how wide it
// sees. Upright phones (390 × 844) got a thin slice of road: 35° across in the cockpit instead of
// ~100° on a computer. Phones on their side (844 × 340) got the opposite: a 120° fisheye in which
// the road ahead is tiny. So the view across is kept between the two limits below.
const MAX_FOV = 105; // vertical, for tall screens: past this the top and bottom stretch
const MAX_ACROSS = 115; // horizontal, for very wide screens

const toRad = (deg: number) => (deg * Math.PI) / 180;
const toDeg = (rad: number) => (rad * 180) / Math.PI;

/** How wide a camera with this vertical fov sees on a screen of this width / height. */
export function horizontalFov(verticalFov: number, aspect: number): number {
  return toDeg(2 * Math.atan(Math.tan(toRad(verticalFov) / 2) * aspect));
}

/** The vertical fov that sees `across` degrees wide on a screen of this width / height. */
function verticalFor(across: number, aspect: number): number {
  return toDeg(2 * Math.atan(Math.tan(toRad(across) / 2) / aspect));
}

/**
 * The vertical fov to use: `baseFov` on ordinary screens; on tall ones wider, so the width still
 * sees `baseFov` (capped); on very wide ones narrower, so the view is at most 115° across.
 */
export function fitFov(baseFov: number, aspect: number): number {
  if (!(aspect > 0)) return baseFov;
  if (aspect < 1) return Math.min(MAX_FOV, verticalFor(baseFov, aspect));
  if (horizontalFov(baseFov, aspect) > MAX_ACROSS) return verticalFor(MAX_ACROSS, aspect);
  return baseFov;
}
