'use client';
import { useFrame } from '@react-three/fiber';
import { Suspense, useRef, type RefObject } from 'react';
import type { Group } from 'three';
import { StreetCar } from '@/components/scene/StreetCar';
import { trafficModel } from '@/components/scene/streetCars';
import { ROAD } from '../city/cityPlan';
import type { BackdropControls } from '../controls';
import { CarLights } from './CarLights';

const SPAN = 420;
const PAINTS = ['#e9ecef', '#16181c', '#7b8794', '#9b1c1c', '#1e3a8a', '#c9a227'];
const LANES = [ROAD.centre - 1.75, ROAD.left + 1.75];
const CARS = [
  { lane: 0, z: -40, speed: 13 },
  { lane: 1, z: -120, speed: 11 },
  { lane: 0, z: -210, speed: 14 },
  { lane: 1, z: -280, speed: 12 },
  { lane: 0, z: -350, speed: 13 },
];

/** Cars coming the other way in the two left lanes, wrapping around once they pass the camera. */
export function OncomingTraffic({ controlsRef }: { controlsRef: RefObject<BackdropControls> }) {
  const cars = useRef<(Group | null)[]>([]);
  const offsets = useRef(CARS.map((car) => car.z));

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.1);
    const own = controlsRef.current.speed * step;
    CARS.forEach((car, i) => {
      offsets.current[i] += own + car.speed * step;
      const z = (((offsets.current[i] % SPAN) + SPAN) % SPAN) - SPAN + 30;
      cars.current[i]?.position.set(LANES[car.lane], 0, z);
    });
  });

  return (
    <group>
      {CARS.map((car, i) => (
        <group
          key={i}
          ref={(group) => {
            cars.current[i] = group;
          }}
          rotation-y={Math.PI}
        >
          <Suspense fallback={null}>
            <StreetCar model={trafficModel(i)} paint={PAINTS[i % PAINTS.length]} />
          </Suspense>
          <CarLights />
        </group>
      ))}
    </group>
  );
}
