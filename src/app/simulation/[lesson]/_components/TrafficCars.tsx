'use client';
import { useFrame } from '@react-three/fiber';
import { Suspense, useMemo, useRef, type RefObject } from 'react';
import type { Group, Mesh } from 'three';
import { makeCityBus } from '@/lib/scene/cityBus';
import { HALF_LENGTH } from '../_lib/traffic/driver';
import { StreetCar } from '@/components/scene/StreetCar';
import { trafficModel } from '@/components/scene/streetCars';
import type { TrafficDef } from '@/lib/simLevels/types';
import type { LevelCourse } from '../_lib/levelCourse';
import type { Session } from '../_lib/session';
import { Beacons } from './Beacons';
import { TrainCars } from './TrainCars';

const PAINTS = ['#ecf0f1', '#2c3e50', '#7f8c8d', '#2980b9', '#c0392b', '#16a085', '#8e44ad'];
const SIREN_PAINT = '#f4f6f6';
const LAMP_SPOTS = [
  { side: 'left', x: -0.85, z: -2.1 },
  { side: 'left', x: -0.85, z: 2.1 },
  { side: 'right', x: 0.85, z: -2.1 },
  { side: 'right', x: 0.85, z: 2.1 },
] as const;

type TrafficCarsProps = { traffic: TrafficDef[]; sessionRef: RefObject<Session<LevelCourse>> };

/** The level's other road users, moved every frame from the traffic simulation; lamps blink. */
export function TrafficCars({ traffic, sessionRef }: TrafficCarsProps) {
  const buses = useMemo(
    () => traffic.map((def) => (def.kind === 'bus' ? makeCityBus('#2980b9') : null)),
    [traffic],
  );
  const cars = useRef<(Group | null)[]>([]);
  const lamps = useRef<(Mesh | null)[]>([]);

  useFrame((_, delta) => {
    const { world } = sessionRef.current.course;
    const blinkOn = Math.floor(world.time * 3) % 2 === 0;
    world.agents.forEach((agent, i) => {
      const car = cars.current[i];
      if (!car) return;
      car.visible = agent.active && !agent.done;
      car.position.set(agent.x, 0, agent.z);
      car.rotation.set(0, -agent.heading, 0);
      const bus = buses[i];
      if (bus) {
        if (!car.visible) return;
        for (const wheel of bus.wheels) wheel.rotation.x -= (agent.speed * delta) / bus.wheelRadius;
        bus.blinkLeft.emissiveIntensity =
          blinkOn && (agent.hazard || agent.signal === 'left') ? 3 : 0;
        bus.blinkRight.emissiveIntensity =
          blinkOn && (agent.hazard || agent.signal === 'right') ? 3 : 0;
        return;
      }
      LAMP_SPOTS.forEach((spot, l) => {
        const lamp = lamps.current[i * LAMP_SPOTS.length + l];
        if (lamp) lamp.visible = blinkOn && (agent.hazard || agent.signal === spot.side);
      });
    });
  });

  return (
    <Suspense fallback={null}>
      {traffic.map((def, i) => (
        <group
          key={def.id}
          visible={false}
          ref={(car: Group | null) => {
            cars.current[i] = car;
          }}
        >
          {buses[i] ? (
            <primitive object={buses[i].group} scale={[1, 1, (2 * HALF_LENGTH.bus) / 11]} />
          ) : def.kind === 'train' ? (
            <TrainCars />
          ) : (
            <StreetCar
              model={def.siren ? 'hatchback' : trafficModel(i)}
              paint={def.siren ? SIREN_PAINT : PAINTS[i % PAINTS.length]}
            />
          )}
          {def.siren && def.kind !== 'train' && <Beacons sessionRef={sessionRef} />}
          {!buses[i] &&
            LAMP_SPOTS.map((spot, l) => (
              <mesh
                key={l}
                position={[spot.x, 0.75, spot.z]}
                visible={false}
                ref={(lamp: Mesh | null) => {
                  lamps.current[i * LAMP_SPOTS.length + l] = lamp;
                }}
              >
                <sphereGeometry args={[0.09, 8, 6]} />
                <meshBasicMaterial color="#ffa21a" />
              </mesh>
            ))}
        </group>
      ))}
    </Suspense>
  );
}
