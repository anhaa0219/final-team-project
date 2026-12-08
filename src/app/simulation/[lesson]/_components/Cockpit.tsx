'use client';
import { PerspectiveCamera } from '@react-three/drei';
import { useRef, type RefObject } from 'react';
import type { Group } from 'three';
import { useHeadLook } from '../_hooks/useHeadLook';
import { EYE_POSITION, EYE_ROTATION, type CameraView } from '../_lib/carLayout';
import { DriverBody } from './DriverBody';
import { DriverArms } from './DriverArms';
import { TopMirrors } from './TopMirrors';

const EYE_FROM_NECK: [number, number, number] = [0, 0.07, -0.09];
const NECK: [number, number, number] = [
  EYE_POSITION[0],
  EYE_POSITION[1] - EYE_FROM_NECK[1],
  EYE_POSITION[2] - EYE_FROM_NECK[2],
];

type CockpitProps = {
  handRefs: RefObject<{ left: Group | null; right: Group | null }>;
  view: CameraView;
};

/**
 * The driver. Cockpit view: the head is the camera (turned by the mouse) plus the mirrors.
 * Chase view: the driver's body is drawn instead. The arms reach the hands in both.
 */
export function Cockpit({ handRefs, view }: CockpitProps) {
  const cabin = useRef<Group>(null);
  const head = useRef<Group>(null);
  useHeadLook(head, EYE_ROTATION[0]);

  return (
    <group ref={cabin}>
      {/* neck pivot sits behind and below the eyes, so turning the head also moves them */}
      {view === 'cockpit' ? (
        <>
          <group ref={head} position={NECK} rotation={EYE_ROTATION}>
            <PerspectiveCamera
              makeDefault
              position={EYE_FROM_NECK}
              fov={70}
              near={0.03}
              far={1500}
            />
          </group>
          <TopMirrors />
        </>
      ) : (
        <DriverBody />
      )}
      <DriverArms cabinRef={cabin} handRefs={handRefs} />
    </group>
  );
}
