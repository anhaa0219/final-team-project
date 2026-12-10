'use client';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import type { Face } from '@/lib/questions/types';
import { makeOfficerFigure, OFFICER_POSES } from '@/lib/scene/officer';
import { FACE_ANGLE } from '@/lib/scene/signs';
import type { Dir } from '@/lib/simLevels/types';
import type { LevelCourse } from '../_lib/levelCourse';
import type { Session } from '../_lib/session';
import { officerAt } from '../_lib/traffic/officer';

const FACE_OF: Record<Dir, Face> = { n: 'north', e: 'east', s: 'south', w: 'west' };
const EASE_S = 0.2; // arms and body settle in about 0.6 s

type OfficerFigureProps = {
  crossId: string;
  x: number;
  z: number;
  sessionRef: RefObject<Session<LevelCourse>>;
};

function approach(current: number, target: number, k: number): number {
  return current + (target - current) * k;
}

/** The traffic officer in the junction box, turning and moving his arms to his current signal. */
export function OfficerFigure({ crossId, x, z, sessionRef }: OfficerFigureProps) {
  const person = useMemo(() => makeOfficerFigure({ x, z, face: 'south', pose: 'sides' }), [x, z]);
  const figure = useRef(person);
  useEffect(() => {
    figure.current = person;
  }, [person]);

  useFrame((_, delta) => {
    const phase = officerAt(sessionRef.current.course.world, crossId);
    if (!phase) return;
    const k = 1 - Math.exp(-Math.min(delta, 0.1) / EASE_S);
    const { arms, group } = figure.current;
    const [left, right] = arms;
    const [rightTurn, leftTurn] = OFFICER_POSES[phase.pose];
    for (const [arm, turn] of [
      [right, rightTurn],
      [left, leftTurn],
    ] as const) {
      arm.root.rotation.set(
        approach(arm.root.rotation.x, turn[0], k),
        approach(arm.root.rotation.y, turn[1], k),
        approach(arm.root.rotation.z, turn[2], k),
      );
    }
    const yaw = FACE_ANGLE[FACE_OF[phase.facing]] + Math.PI;
    const now = group.rotation.y;
    const turnBy = Math.atan2(Math.sin(yaw - now), Math.cos(yaw - now));
    group.rotation.y = now + turnBy * k;
  });

  return <primitive object={person.group} />;
}
