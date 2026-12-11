import {
  Matrix4,
  Quaternion,
  Vector3,
  type Material,
  type Mesh,
  type MeshStandardMaterial,
  type Object3D,
} from 'three';

import { wheelPart, type RollingWheels } from './carWheels';
import { STREET_CARS } from './streetCars';

// The player's car: the hatchback, driven from its left seat. The file is in the car frame
// (metres, origin on the ground at the wheelbase centre, front toward -z). Its "SteeringWheel"
// node sits at the rim centre with local +y along the column toward the driver and +z up the rim.
export const CAR_URL = STREET_CARS.hatchback.url;
const RIM_GRIP = 0.17; // where the hands hold the rim, from its centre (rim radius 0.19 m)
const GLASS_OPACITY = 0.12; // the street cars' dark tint would hide the road from the seat
const GLASS_MATERIALS = ['Windows.002', 'Glass0031Mtl'];

// Rim grips at "quarter to three", in the steering wheel's own frame (+x = the car's left).
const GRIP = { left: new Vector3(RIM_GRIP, 0, 0), right: new Vector3(-RIM_GRIP, 0, 0) };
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
};

function part(model: Object3D, name: string): Object3D {
  const node = model.getObjectByName(name);
  if (!node) throw new Error(`Car model is missing "${name}"`);
  return node;
}

/** Clear glass, so the driver sees out; each player car gets its own copy. */
function clearGlass(material: Material, copies: Map<Material, Material>): Material {
  if (!GLASS_MATERIALS.includes(material.name)) return material;
  const own = copies.get(material) ?? material.clone();
  Object.assign(own as MeshStandardMaterial, { opacity: GLASS_OPACITY, depthWrite: false });
  copies.set(material, own);
  return own;
}

/** Clones the loaded glTF and finds the parts the simulation moves. */
export function prepareCar(scene: Object3D): PreparedCar {
  const model = scene.clone(true);
  model.updateMatrixWorld(true);
  const glass = new Map<Material, Material>();
  model.traverse((node) => {
    const mesh = node as Mesh;
    if (!mesh.isMesh || Array.isArray(mesh.material)) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.material = clearGlass(mesh.material, glass);
  });

  const steering = part(model, 'SteeringWheel');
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
    tyreRadius: STREET_CARS.hatchback.tyreRadius,
  };
}
