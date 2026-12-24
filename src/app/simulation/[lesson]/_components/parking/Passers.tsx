'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, type RefObject } from 'react';
import type { Group } from 'three';
import { StreetCar } from '@/components/scene/StreetCar';
import { trafficModel } from '@/components/scene/streetCars';
import { makePerson, type PersonView } from '@/lib/scene/person';
import type { PasserDef } from '@/lib/simLevels/parking/types';
import type { LevelCourse } from '../../_lib/levelCourse';
import { PASSER_PAINTS } from '../../_lib/parking/paints';
import type { Session } from '../../_lib/session';

const STEPS_PER_M = 2.2; // swing of the legs, as the walkers at a zebra

type PassersProps = { passers: PasserDef[]; sessionRef: RefObject<Session<LevelCourse>> };

/** People and cars going by in the car park, placed every frame from the simulation. */
export function Passers({ passers, sessionRef }: PassersProps) {
  const people = useMemo<(PersonView | null)[]>(
    () =>
      passers.map(({ kind }, i) =>
        kind === 'person' ? makePerson({ shirt: PASSER_PAINTS[i % PASSER_PAINTS.length] }) : null,
      ),
    [passers],
  );
  const groups = useRef<(Group | null)[]>([]);

  useFrame(() => {
    sessionRef.current.course.parking?.passers.forEach((passer, i) => {
      const group = groups.current[i];
      if (!group) return;
      group.visible = passer.isActive;
      group.position.set(passer.x, 0, passer.z);
      group.rotation.y = -passer.heading;
      people[i]?.animate(passer.along * STEPS_PER_M, passer.speed > 0 ? 1 : 0);
    });
  });

  return passers.map(({ path: [start] }, i) => {
    const person = people[i];
    return (
      <group
        key={i}
        ref={(group) => {
          groups.current[i] = group;
        }}
        position={[start.x, 0, start.z]}
      >
        {person ? (
          <primitive object={person.group} />
        ) : (
          <StreetCar model={trafficModel(i)} paint={PASSER_PAINTS[i % PASSER_PAINTS.length]} />
        )}
      </group>
    );
  });
}
