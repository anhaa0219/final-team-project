'use client';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef, type RefObject } from 'react';
import type { Group } from 'three';
import { animateCar } from '../_lib/carMotion';
import { prepareCar } from '@/components/scene/carModel';
import { STREET_CARS, type StreetCarModel } from '@/components/scene/streetCars';
import type { Session } from '../_lib/session';
import { RiggedHand } from './RiggedHand';

type RealCarProps = {
  sessionRef: RefObject<Session>;
  handRefs: RefObject<{ left: Group | null; right: Group | null }>;
  model: StreetCarModel;
  paint: string;
};

/**
 * The player's car: the chosen street car (CC-BY 4.0, see public/CREDITS.md) with a working steering
 * wheel, steered and rolling road wheels, and the driver's hands on the yoke.
 */
export function RealCar({ sessionRef, handRefs, model, paint }: RealCarProps) {
  const { scene } = useGLTF(STREET_CARS[model].url);
  const car = useMemo(() => prepareCar(scene, model), [scene, model]);
  const handsPivot = useRef<Group>(null);

  useEffect(() => {
    car.paint?.color.set(paint);
  }, [car, paint]);

  useFrame((_, delta) => {
    animateCar(car, sessionRef.current, Math.min(delta, 0.1), handsPivot.current);
  });

  return (
    <group>
      <primitive object={car.model} />
      <group position={car.column.position} quaternion={car.column.quaternion}>
        <group ref={handsPivot}>
          {(['left', 'right'] as const).map((side) => (
            <group
              key={side}
              position={car.grips[side].position}
              quaternion={car.grips[side].quaternion}
              ref={(hand) => {
                handRefs.current[side] = hand;
              }}
            >
              <Suspense fallback={null}>
                <RiggedHand side={side} />
              </Suspense>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}
