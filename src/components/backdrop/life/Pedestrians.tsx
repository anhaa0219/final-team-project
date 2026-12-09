'use client';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { AnimationMixer, type Group } from 'three';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { atmosphere } from '../atmosphere/atmosphere';
import type { BackdropControls } from '../controls';
import { Umbrella } from './Umbrella';
import { firstSkin, usePeopleModels } from './usePeopleModels';
import { UMBRELLAS, planWalkers } from './walkerPlan';

const CAMERA_CLEARANCE = 2.2;
const WALK_CLIP_SPEED = 1.3; // m/s the walk clip was animated at

type PedestriansProps = {
  controlsRef: RefObject<BackdropControls>;
  span?: number; // metres of street the people loop over
  count?: number;
};

/**
 * People on both pavements: strolling either way, some side by side, some standing at the shop
 * windows or the curb. Everyone has their own height and pace, and opens an umbrella in the rain.
 */
export function Pedestrians({ controlsRef, span = 240, count = 30 }: PedestriansProps) {
  const models = usePeopleModels();
  const walkers = useMemo(
    () => planWalkers(count, span, models.length),
    [count, span, models.length],
  );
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
        const clip = walker.standing ? model.idle : model.walk;
        const action = mixer.clipAction(clip);
        action.timeScale = walker.standing ? 0.8 + (i % 5) * 0.1 : walker.speed / WALK_CLIP_SPEED;
        action.time = (i * 0.37) % clip.duration; // nobody in step with anyone else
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
      const z = (((moved % span) + span) % span) - span + 25;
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
          rotation-y={walker.facing}
          scale={walker.scale}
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
