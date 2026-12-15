// A flat mirror seen from the driver's eye: the eye's image behind the glass looks out through the
// glass as through a window (an off-axis frustum), so the whole picture lands on the glass.
import { Quaternion, Shape, ShapeGeometry, Vector3 } from 'three';
import type { MirrorPlane } from './carLayout';

/** The glass outline in the mirror's own frame (x across, y up, +z out of the glass). */
export type GlassBounds = { minX: number; maxX: number; minY: number; maxY: number };
export type Frustum = { left: number; right: number; top: number; bottom: number; near: number };

const INSET = 0.97; // a hair smaller than the glass, so it stays inside the housing
const IN_FRONT_M = 0.004; // just in front of the model's own glass
const FACING = new Vector3(0, 0, 1);

function roundedRect(width: number, height: number): ShapeGeometry {
  const radius = Math.min(width, height) * 0.3;
  const [x, y] = [width / 2, height / 2];
  const shape = new Shape()
    .moveTo(-x + radius, -y)
    .lineTo(x - radius, -y)
    .quadraticCurveTo(x, -y, x, -y + radius)
    .lineTo(x, y - radius)
    .quadraticCurveTo(x, y, x - radius, y)
    .lineTo(-x + radius, y)
    .quadraticCurveTo(-x, y, -x, y - radius)
    .lineTo(-x, -y + radius)
    .quadraticCurveTo(-x, -y, -x + radius, -y);
  return new ShapeGeometry(shape, 4);
}

/**
 * The mirror's frame is turned the way the driver aimed it, but its shape lies on the model's glass
 * so no edge of it hides behind that glass. Its uv runs across the picture, flipped left-right.
 */
export function mirrorGlass({ centre, width, height, normal, aimNormal }: MirrorPlane) {
  const facing = new Vector3(...normal).normalize();
  const quaternion = new Quaternion().setFromUnitVectors(FACING, new Vector3(...aimNormal));
  const onGlass = quaternion
    .clone()
    .invert()
    .multiply(new Quaternion().setFromUnitVectors(FACING, facing));
  const geometry = roundedRect(width * INSET, height * INSET).applyQuaternion(onGlass);
  geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  if (!box) throw new Error('mirror glass has no size');
  const bounds: GlassBounds = {
    minX: box.min.x,
    maxX: box.max.x,
    minY: box.min.y,
    maxY: box.max.y,
  };
  const position = geometry.getAttribute('position');
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < position.count; i++) {
    uv.setXY(
      i,
      (bounds.maxX - position.getX(i)) / (bounds.maxX - bounds.minX),
      (position.getY(i) - bounds.minY) / (bounds.maxY - bounds.minY),
    );
  }
  uv.needsUpdate = true;
  const at = new Vector3(...centre).addScaledVector(facing, IN_FRONT_M);
  return { geometry, bounds, position: at, quaternion };
}

/**
 * The view through the glass from the eye's mirror image, for an eye at `eye` in the mirror's frame
 * (z > 0: in front of the glass). The camera sits at (x, y, -z) facing out of the glass. Its near
 * plane lies `pastGlass` beyond the glass, so neither the mirror's housing nor anything behind the
 * mirror shows; the frustum keeps the glass's outline.
 */
export function mirrorFrustum(eye: Vector3, bounds: GlassBounds, pastGlass = 0): Frustum {
  const near = eye.z + pastGlass;
  const scale = near / eye.z;
  return {
    left: (eye.x - bounds.maxX) * scale,
    right: (eye.x - bounds.minX) * scale,
    top: (bounds.maxY - eye.y) * scale,
    bottom: (bounds.minY - eye.y) * scale,
    near,
  };
}
