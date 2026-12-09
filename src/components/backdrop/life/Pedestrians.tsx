'use client';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { AnimationMixer, type Group } from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { atmosphere } from '../atmosphere/atmosphere';
import { FRONT, ROAD, seeded } from '../city/cityPlan';
import type { BackdropControls } from '../controls';
import { Umbrella } from './Umbrella';
import { firstSkin, usePeopleModels } from './usePeopleModels';

const COUNT = 18;
const SPAN = 240; // metres of street the walkers loop over
const CAMERA_CLEARANCE = 2.2;
const UMBRELLAS = ['#1d1f24', '#7a1d2b', '#1f3d6b', '#2d5a3a', '#6b6f75', '#b8860b'];

type Walker = {
  x: number;
  z: number;
  direction: 1 | -1;
  speed: number;
  model: number;
  umbrella: string | null;
};

function planWalkers(models: number): Walker[] {
  const random = seeded(77);
  return Array.from({ length: COUNT }, () => {
    const right = random() < 0.5;
    const [inner, outer] = right
      ? [ROAD.right + 1.6, FRONT.right - 1]
      : [FRONT.left + 1, ROAD.left - 1.6];
    return {
      x: inner + random() * (outer - inner),
      z: -random() * SPAN,
      direction: random() < 0.5 ? 1 : -1,
      speed: 1.15 + random() * 0.45,
      model: Math.floor(random() * models),
      umbrella: random() < 0.75 ? UMBRELLAS[Math.floor(random() * UMBRELLAS.length)] : null,
    };
  });
}

/** People strolling both ways on both pavements, opening umbrellas when it rains. */
export function Pedestrians({ controlsRef }: { controlsRef: RefObject<BackdropControls> }) {
  const models = usePeopleModels();
  const walkers = useMemo(() => planWalkers(models.length), [models.length]);
  const groups = useRef<(Group | null)[]>([]);
  const umbrellas = useRef<(Group | null)[]>([]);
  const people = useMemo(
    () =>
      walkers.map((walker, i) => {
        const model = models[walker.model];
        const body = clone(model.scene);
        body.traverse((node) => (node.castShadow = true));
        const skin = firstSkin(body);
        const mixer = new AnimationMixer(model.onSkin && skin ? skin : body);
        const action = mixer.clipAction(model.walk);
        action.timeScale = walker.speed / 1.3;
        action.time = (i * 0.37) % model.walk.duration;
        return { body, mixer, action };
      }),
    [walkers, models],
  );

  useEffect(() => {
    people.forEach(({ action }) => action.play());
    return () => people.forEach(({ mixer }) => mixer.stopAllAction());
  }, [people]);

  useFrame(({ clock, camera }, delta) => {
    const travelled = controlsRef.current.distance;
    const raining = atmosphere.mood.fx.rain > 0.25;
    walkers.forEach((walker, i) => {
      const moved = walker.z + travelled + walker.direction * walker.speed * clock.elapsedTime;
      const z = (((moved % SPAN) + SPAN) % SPAN) - SPAN + 25;
      const group = groups.current[i];
      group?.position.set(walker.x, 0.16, z);
      // Don't let anyone walk through the lens.
      const near =
        Math.hypot(walker.x - camera.position.x, z - camera.position.z) < CAMERA_CLEARANCE;
      if (group) group.visible = !near;
      const umbrella = umbrellas.current[i];
      if (umbrella) umbrella.visible = raining && walker.umbrella !== null;
      people[i].mixer.update(Math.min(delta, 0.1));
    });
  });

  return (
    <group>
      {walkers.map((walker, i) => (
        <group
          key={i}
          ref={(group) => {
            groups.current[i] = group;
          }}
          rotation-y={walker.direction === 1 ? 0 : Math.PI}
        >
          <primitive object={people[i].body} />
          <Umbrella
            color={walker.umbrella ?? UMBRELLAS[0]}
            ref={(group) => {
              umbrellas.current[i] = group;
            }}
          />
        </group>
      ))}
    </group>
  );
}
