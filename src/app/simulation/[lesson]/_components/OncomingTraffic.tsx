'use client';
import { useFrame } from '@react-three/fiber';
import { Suspense, useRef, type RefObject } from 'react';
import type { Group } from 'three';
import { StreetCar } from '@/components/scene/StreetCar';
import { trafficModel } from '@/components/scene/streetCars';
import type { Scenario } from '../_lib/scenarios';
import type { Session } from '../_lib/session';
import { oncomingCar } from '../_lib/world';

const COLORS = ['#ecf0f1', '#2c3e50', '#7f8c8d', '#2980b9', '#16a085', '#8e44ad', '#d35400'];

/** Cars in the opposite lane, driving towards the player (+z). */
export function OncomingTraffic({
  sessionRef,
  scenario,
  count,
}: {
  sessionRef: RefObject<Session>;
  scenario: Scenario;
  count: number;
}) {
  const cars = useRef<(Group | null)[]>([]);

  useFrame(() => {
    const { time } = sessionRef.current;
    cars.current.forEach((car, i) => {
      if (!car) return;
      const spot = oncomingCar(scenario, i, time);
      car.visible = spot !== null;
      if (spot) car.position.set(spot.x, 0, spot.z);
    });
  });

  return (
    <Suspense fallback={null}>
      {Array.from({ length: count }, (_, i) => (
        <StreetCar
          model={trafficModel(i)}
          key={i}
          paint={COLORS[i % COLORS.length]}
          rotation={[0, Math.PI, 0]}
          ref={(car: Group | null) => {
            cars.current[i] = car;
          }}
        />
      ))}
    </Suspense>
  );
}
