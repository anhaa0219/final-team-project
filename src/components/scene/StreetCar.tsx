'use client';
import { useGLTF } from '@react-three/drei';
import { useFrame, type ThreeElements } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { Vector3, type Group, type Mesh, type MeshStandardMaterial, type Object3D } from 'three';
import { rollWheels, wheelPart, type RollingWheels } from './carWheels';
import { STREET_CARS, type StreetCarModel } from './streetCars';

const WHEELS = ['WheelFrontL', 'WheelFrontR', 'WheelRearL', 'WheelRearR'];

type PreparedCar = RollingWheels & { model: Object3D; paint: MeshStandardMaterial | null };

/** Clones the shared glTF, gives this car its own body paint and finds its wheels. */
function prepareCar(scene: Object3D, kind: StreetCarModel): PreparedCar {
  const { paintMaterial, tyreRadius } = STREET_CARS[kind];
  const model = scene.clone(true);
  let paint: MeshStandardMaterial | null = null;
  model.traverse((node) => {
    const mesh = node as Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const material = mesh.material as MeshStandardMaterial;
    if (Array.isArray(mesh.material) || material.name !== paintMaterial) return;
    paint ??= Object.assign(material.clone(), { roughness: 0.3, metalness: 0.35 });
    mesh.material = paint;
  });
  model.updateMatrixWorld(true);
  const wheels = WHEELS.flatMap((name) => {
    const node = model.getObjectByName(name);
    return node ? [wheelPart(node, name.includes('Front'))] : [];
  });
  return { model, paint, wheels, spin: 0, tyreRadius };
}

const scratch = { position: new Vector3(), forward: new Vector3() };

type StreetCarProps = ThreeElements['group'] & {
  model?: StreetCarModel;
  paint?: string;
  /** Forward speed in m/s for a car that stays put while the world moves (the hero car). */
  speedRef?: RefObject<number>;
};

/**
 * A street car as a prop: facing -z, origin on the ground at its centre. Its wheels roll with
 * `speedRef` when given, otherwise with how far the car itself moved since the last frame.
 */
export function StreetCar({ model = 'hatchback', paint, speedRef, ...groupProps }: StreetCarProps) {
  const { scene } = useGLTF(STREET_CARS[model].url);
  const car = useMemo(() => prepareCar(scene, model), [scene, model]);
  const anchor = useRef<Group>(null);
  const last = useRef<Vector3 | null>(null);

  useEffect(() => {
    if (paint) car.paint?.color.set(paint);
  }, [car, paint]);

  useFrame((_, delta) => {
    if (speedRef) return rollWheels(car, 0, speedRef.current * Math.min(delta, 0.1));
    if (!anchor.current) return;
    const position = anchor.current.getWorldPosition(scratch.position);
    const moved = last.current ? position.clone().sub(last.current) : null;
    last.current = position.clone();
    if (!moved || moved.lengthSq() > 25) return; // first frame, or the car was teleported
    anchor.current.getWorldDirection(scratch.forward); // the group's +z: the car's back
    rollWheels(car, 0, -moved.dot(scratch.forward));
  });

  return (
    <group {...groupProps}>
      <primitive object={car.model} />
      <group ref={anchor} />
    </group>
  );
}

Object.values(STREET_CARS).forEach(({ url }) => useGLTF.preload(url));
