'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, type RefObject } from 'react';
import { makePerson } from '@/lib/scene/person';
import type { LevelCourse } from '../_lib/levelCourse';
import type { Session } from '../_lib/session';

const SHIRTS = ['#d35400', '#2e86de', '#27ae60', '#c0392b'];

type WalkersProps = { count: number; sessionRef: RefObject<Session<LevelCourse>> };

/** Pedestrians at the crosswalks, placed every frame from the simulation. */
export function Walkers({ count, sessionRef }: WalkersProps) {
  const people = useMemo(
    () => Array.from({ length: count }, (_, i) => makePerson({ shirt: SHIRTS[i % SHIRTS.length] })),
    [count],
  );

  useFrame(() => {
    const { world } = sessionRef.current.course;
    world.walkers.forEach((walker, i) => {
      const person = people[i];
      if (!person) return;
      person.group.position.set(walker.x, 0, walker.z);
      person.group.rotation.y = -walker.heading;
      person.animate(walker.walked * 2.2, walker.walking ? 1 : 0);
    });
  });

  return (
    <>
      {people.map((person, i) => (
        <primitive key={i} object={person.group} />
      ))}
    </>
  );
}
