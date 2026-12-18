import { Mesh, PerspectiveCamera, PlaneGeometry } from 'three';
import { describe, expect, it } from 'vitest';
import { isInView } from './inView';

// A 70° camera at the origin looking down -z (three.js cameras look down their own -z).
function cameraWithAspect(aspect: number) {
  return new PerspectiveCamera(70, aspect, 0.03, 1500);
}

function glassAt(x: number, y: number, z: number) {
  const glass = new Mesh(new PlaneGeometry(0.2, 0.1));
  glass.position.set(x, y, z);
  return glass;
}

describe('isInView', () => {
  it('sees glass in front of the camera', () => {
    expect(isInView(glassAt(0.3, 0, -0.6), cameraWithAspect(16 / 10))).toBe(true);
  });

  it('does not see glass behind the camera', () => {
    expect(isInView(glassAt(0, 0, 0.6), cameraWithAspect(16 / 10))).toBe(false);
  });

  it('loses a wing mirror off the side of an upright phone, not of a wide screen', () => {
    const wing = glassAt(-0.55, -0.19, -0.69); // about where the left wing sits from the eye
    expect(isInView(wing, cameraWithAspect(16 / 10))).toBe(true);
    expect(isInView(wing, cameraWithAspect(390 / 844))).toBe(false);
  });

  it('follows the camera when it moves', () => {
    const camera = cameraWithAspect(16 / 10);
    const glass = glassAt(0, 0, -0.6);
    camera.rotation.y = Math.PI; // turned round
    expect(isInView(glass, camera)).toBe(false);
  });
});
