'use client';
import { PerspectiveCamera } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useRef, type RefObject } from 'react';
import type { Group } from 'three';
import { useHeadLook } from '../_hooks/useHeadLook';
import type { CameraView, CarLayout } from '../_lib/carLayout';
import { fitFov } from '../_lib/fitFov';
import { DriverBody } from './DriverBody';
import { DriverArms } from './DriverArms';
import { CarMirrors } from './CarMirrors';

const EYE_FROM_NECK: [number, number, number] = [0, 0.07, -0.09];
const COCKPIT_FOV = 70;

type CockpitProps = {
  handRefs: RefObject<{ left: Group | null; right: Group | null }>;
  view: CameraView;
  layout: CarLayout;
};

/**
 * The driver. Cockpit view: the head is the camera (turned by the mouse) plus the mirrors.
 * Chase view: the driver's body is drawn instead. The arms reach the hands in both.
 */
export function Cockpit({ handRefs, view, layout }: CockpitProps) {
  const { eye, eyeRotation } = layout;
  const neck: [number, number, number] = [
    eye[0],
    eye[1] - EYE_FROM_NECK[1],
    eye[2] - EYE_FROM_NECK[2],
  ];
  const cabin = useRef<Group>(null);
  const head = useRef<Group>(null);
  useHeadLook(head, eyeRotation[0]);
  const aspect = useThree((state) => state.size.width / state.size.height);

  return (
    <group ref={cabin}>
      {/* neck pivot sits behind and below the eyes, so turning the head also moves them */}
      {view === 'cockpit' ? (
        <>
          <group ref={head} position={neck} rotation={eyeRotation}>
            <PerspectiveCamera
              makeDefault
              position={EYE_FROM_NECK}
              fov={fitFov(COCKPIT_FOV, aspect)}
              near={0.03}
              far={1500}
            />
          </group>
          <CarMirrors layout={layout} />
        </>
      ) : (
        <DriverBody layout={layout} />
      )}
      <DriverArms cabinRef={cabin} handRefs={handRefs} layout={layout} />
    </group>
  );
}
