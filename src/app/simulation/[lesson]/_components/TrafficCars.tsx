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
import { AmberBeacon } from './AmberBeacon';
import { Beacons } from './Beacons';
import { Bicycle } from './Bicycle';
import { ConvoyHeadlights } from './ConvoyHeadlights';
import { TrafficHeadlights } from './TrafficHeadlights';
import { TrainCars } from './TrainCars';
import { WorksBarrier } from './WorksBarrier';

const PAINTS = ['#ecf0f1', '#2c3e50', '#7f8c8d', '#2980b9', '#c0392b', '#16a085', '#8e44ad'];
const SIREN_PAINT = '#f4f6f6';
const BEACON_PAINT = '#e67e22'; // road-service orange
const CAR_ROOF_M = 1.55; // hatchback roof, where Beacons sit too
const LAMP_SPOTS = [
  { side: 'left', x: -0.85, z: -2.1 },
  { side: 'left', x: -0.85, z: 2.1 },
  { side: 'right', x: 0.85, z: -2.1 },
  { side: 'right', x: 0.85, z: 2.1 },
] as const;

/** Cars, trucks and trains carry blinking corner lamps; buses have their own, bikes and barriers none. */
function hasCornerLamps(def: TrafficDef): boolean {
  return def.kind !== 'bus' && def.kind !== 'bike' && def.kind !== 'works';
}

/** At night everything with an engine on the road drives with dipped headlights. */
function hasHeadlights({ kind }: TrafficDef): boolean {
  return kind === 'car' || kind === 'bus' || kind === 'truck';
}

type TrafficCarsProps = {
  traffic: TrafficDef[];
  sessionRef: RefObject<Session<LevelCourse>>;
  night: boolean;
};

/** The level's other road users, moved every frame from the traffic simulation; lamps blink. */
export function TrafficCars({ traffic, sessionRef, night }: TrafficCarsProps) {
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
          ) : def.kind === 'bike' ? (
            <Bicycle sessionRef={sessionRef} index={i} />
          ) : def.kind === 'works' ? (
            <WorksBarrier
              keepSide={def.keepSide}
              hasBeacon={def.beacon === true}
              sessionRef={sessionRef}
            />
          ) : (
            <StreetCar
              model={def.siren || def.beacon ? 'hatchback' : trafficModel(i)}
              paint={
                def.siren ? SIREN_PAINT : def.beacon ? BEACON_PAINT : PAINTS[i % PAINTS.length]
              }
            />
          )}
          {(def.siren || def.escort) && def.kind !== 'train' && <Beacons sessionRef={sessionRef} />}
          {def.escort && !def.siren && def.kind === 'car' && <ConvoyHeadlights />}
          {night && hasHeadlights(def) && <TrafficHeadlights halfLength={HALF_LENGTH[def.kind]} />}
          {def.beacon && def.kind !== 'works' && def.kind !== 'bike' && (
            <AmberBeacon
              sessionRef={sessionRef}
              position={[0, buses[i]?.roofHeight ?? CAR_ROOF_M, 0.2]}
            />
          )}
          {hasCornerLamps(def) &&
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
