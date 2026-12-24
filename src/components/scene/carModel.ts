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
import { STREET_CARS, type StreetCarModel } from './streetCars';

// The player's car: one of the street cars (see streetCars.ts), driven from its left seat.
const GLASS_OPACITY = 0.12; // the street cars' dark tint would hide the road from the seat

// Hand frame on a grip: rim runs along +y (up the grip), +z toward the driver.
const GRIP_ROTATION = new Quaternion().setFromRotationMatrix(
  new Matrix4().makeBasis(new Vector3(-1, 0, 0), new Vector3(0, 0, 1), new Vector3(0, 1, 0)),
);

export type PreparedCar = RollingWheels & {
  model: Object3D;
  paint: MeshStandardMaterial | null; // the body's own copy, to recolour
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
function clearGlass(material: Material, glass: string[], copies: Map<Material, Material>) {
  if (!glass.includes(material.name)) return material;
  const own = copies.get(material) ?? material.clone();
  Object.assign(own as MeshStandardMaterial, {
    opacity: GLASS_OPACITY,
    transparent: true,
    depthWrite: false,
  });
  copies.set(material, own);
  return own;
}

/** The body paint; each player car gets its own copy, so traffic keeps its colours. */
function ownPaint(material: Material, name: string, copies: Map<Material, Material>) {
  if (material.name !== name) return material;
  const own = copies.get(material) ?? material.clone();
  Object.assign(own as MeshStandardMaterial, { roughness: 0.3, metalness: 0.35 });
  copies.set(material, own);
  return own;
}

/** Clones the loaded glTF and finds the parts the simulation moves. */
export function prepareCar(scene: Object3D, kind: StreetCarModel): PreparedCar {
  const { glassMaterials, paintMaterial, rimGrip, tyreRadius } = STREET_CARS[kind];
  const model = scene.clone(true);
  model.updateMatrixWorld(true);
  const copies = new Map<Material, Material>();
  let paint: MeshStandardMaterial | null = null;
  model.traverse((node) => {
    const mesh = node as Mesh;
    if (!mesh.isMesh || Array.isArray(mesh.material)) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.material = clearGlass(mesh.material, glassMaterials, copies);
    mesh.material = ownPaint(mesh.material, paintMaterial, copies);
    if (mesh.material.name === paintMaterial) paint = mesh.material as MeshStandardMaterial;
  });

  const steering = part(model, 'SteeringWheel');
  const column = {
    position: steering.getWorldPosition(new Vector3()),
    quaternion: steering.getWorldQuaternion(new Quaternion()),
  };
  // Rim grips at "quarter to three", in the steering wheel's own frame (+x = the car's left).
  const grips = {
    left: { position: new Vector3(rimGrip, 0, 0), quaternion: GRIP_ROTATION.clone() },
    right: { position: new Vector3(-rimGrip, 0, 0), quaternion: GRIP_ROTATION.clone() },
  };
  const wheels = ['WheelFrontL', 'WheelFrontR', 'WheelRearL', 'WheelRearR'].map((name) =>
    wheelPart(part(model, name), name.includes('Front')),
  );
  return {
    model,
    paint,
    steering,
    steeringRest: steering.quaternion.clone(),
    column,
    grips,
    wheels,
    spin: 0,
    tyreRadius,
  };
}
