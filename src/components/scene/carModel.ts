import {
  Matrix4,
  type MeshStandardMaterial,
  Quaternion,
  Vector3,
  type Material,
  type Mesh,
  type MeshPhysicalMaterial,
  type Object3D,
} from 'three';

import { wheelPart, type RollingWheels } from './carWheels';

export const CAR_URL = '/models/car/CarConcept.glb';
// Model space has the front at +z; this puts the wheelbase centre on the car-frame origin
// (used together with a half-turn about y), and the tyres on the ground.
export const MODEL_POSITION: [number, number, number] = [0, -0.023, 0.086];

// Yoke grips, in the steering column's own frame (column axis = +y, pointing at the driver).
const GRIP = { left: new Vector3(0.159, 0.25, 0.011), right: new Vector3(-0.159, 0.25, 0.011) };
// Hand frame on a grip: rim runs along +y (up the grip), +z toward the driver.
const GRIP_ROTATION = new Quaternion().setFromRotationMatrix(
  new Matrix4().makeBasis(new Vector3(-1, 0, 0), new Vector3(0, 0, 1), new Vector3(0, 1, 0)),
);

export type PreparedCar = RollingWheels & {
  model: Object3D;
  steering: Object3D;
  steeringRest: Quaternion;
  column: { position: Vector3; quaternion: Quaternion };
  grips: Record<'left' | 'right', { position: Vector3; quaternion: Quaternion }>;
  paints: MeshStandardMaterial[]; // this car's own main body paint, safe to recolour
};

function part(model: Object3D, name: string): Object3D {
  const node = model.getObjectByName(name);
  if (!node) throw new Error(`Car model is missing "${name}"`);
  return node;
}

/** Real-time friendly glass: plain transparency instead of the costly transmission pass. */
function simplifyGlass(material: Material) {
  const glass = material as MeshPhysicalMaterial;
  if (!(glass.transmission > 0)) return;
  glass.transmission = 0;
  glass.transparent = true;
  glass.opacity = 0.16;
  glass.depthWrite = false;
  glass.needsUpdate = true;
}

/** Clones the loaded glTF and finds the parts the simulation moves. */
export function prepareCar(scene: Object3D): PreparedCar {
  const model = scene.clone(true);
  model.updateMatrixWorld(true);
  const paints = new Map<Material, MeshStandardMaterial>();
  model.traverse((node) => {
    const mesh = node as Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    [mesh.material].flat().forEach(simplifyGlass);
    const material = mesh.material as MeshStandardMaterial;
    if (!Array.isArray(mesh.material) && material.name.startsWith('Paint 1')) {
      const own = paints.get(material) ?? material.clone();
      paints.set(material, own);
      mesh.material = own;
    }
  });
  const plate = model.getObjectByName('License_Plate'); // carries a third-party logo
  if (plate) plate.visible = false;

  const steering = part(model, 'InteriorSteeringCylinder');
  const column = {
    position: steering.getWorldPosition(new Vector3()),
    quaternion: steering.getWorldQuaternion(new Quaternion()),
  };
  const grips = {
    left: { position: GRIP.left.clone(), quaternion: GRIP_ROTATION.clone() },
    right: { position: GRIP.right.clone(), quaternion: GRIP_ROTATION.clone() },
  };
  const wheels = ['WheelFrontL', 'WheelFrontR', 'WheelRearL', 'WheelRearR'].map((name) =>
    wheelPart(part(model, name), name.includes('Front')),
  );
  return {
    model,
    steering,
    steeringRest: steering.quaternion.clone(),
    column,
    grips,
    wheels,
    spin: 0,
    paints: [...paints.values()],
  };
}
