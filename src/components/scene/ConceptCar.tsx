'use client';
import { useGLTF } from '@react-three/drei';
import { useFrame, type ThreeElements } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { CAR_URL, MODEL_POSITION, prepareCar } from './carModel';
import { rollWheels } from './carWheels';

type ConceptCarProps = ThreeElements['group'] & {
  paint?: string;
  /** Forward speed in m/s, read every frame to roll the wheels. */
  speedRef?: RefObject<number>;
};

/** The CarConcept glTF (CC-BY 4.0) as a prop: facing -z, origin on the ground at its centre. */
export function ConceptCar({ paint, speedRef, ...groupProps }: ConceptCarProps) {
  const { scene } = useGLTF(CAR_URL);
  const car = useMemo(() => prepareCar(scene), [scene]);
  const carRef = useRef(car);

  useEffect(() => {
    if (paint) carRef.current.paints.forEach((material) => material.color.set(paint));
  }, [paint]);

  useFrame((_, delta) => {
    if (speedRef) rollWheels(carRef.current, 0, speedRef.current * Math.min(delta, 0.1));
  });

  return (
    <group {...groupProps}>
      <group rotation={[0, Math.PI, 0]} position={MODEL_POSITION}>
        <primitive object={car.model} />
      </group>
    </group>
  );
}
