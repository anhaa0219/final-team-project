import { Frustum, Matrix4, type Camera, type Object3D } from 'three';

const sight = new Frustum();
const viewProjection = new Matrix4();

/** Whether any of `object` (its bounding sphere) is inside what `camera` sees right now. */
export function isInView(object: Object3D, camera: Camera): boolean {
  object.updateWorldMatrix(true, false);
  camera.updateWorldMatrix(true, false);
  viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  return sight.setFromProjectionMatrix(viewProjection).intersectsObject(object);
}
