'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, type RefObject } from 'react';
import { Vector3, type Group, type Mesh } from 'three';
import type { CarLayout } from '../_lib/carLayout';

const UPPER_ARM = 0.34;
const FOREARM = 0.33;
const UP = new Vector3(0, 1, 0);

function shouldersOf(layout: CarLayout): Record<'left' | 'right', Vector3> {
  const { seatX, shoulderHalfWidth, shoulderHeight, shoulderZ } = layout;
  return {
    left: new Vector3(seatX - shoulderHalfWidth, shoulderHeight, shoulderZ),
    right: new Vector3(seatX + shoulderHalfWidth, shoulderHeight, shoulderZ),
  };
}

type Side = 'left' | 'right';
type Bones = { upper: Mesh | null; lower: Mesh | null };

const scratch = {
  hand: new Vector3(),
  dir: new Vector3(),
  pole: new Vector3(),
  elbow: new Vector3(),
};

const boneScratch = new Vector3();

/** Places a cylinder (axis y, height 1) between two points. */
function placeBone(bone: Mesh | null, from: Vector3, to: Vector3) {
  if (!bone) return;
  const direction = boneScratch.copy(to).sub(from); // reused: this runs every frame
  bone.position.copy(from).addScaledVector(direction, 0.5);
  bone.scale.set(1, direction.length(), 1);
  bone.quaternion.setFromUnitVectors(UP, direction.normalize());
}

/** Two-bone IK: shoulder → elbow → hand, elbow pointing down and out like a relaxed driver. */
function solveArm(shoulder: Vector3, side: Side, hand: Group, cabin: Group, bones: Bones) {
  const cuff = hand.getObjectByName('cuff');
  if (!cuff) return; // hand model still loading
  const target = cuff.getWorldPosition(scratch.hand);
  cabin.worldToLocal(target);
  const reach = Math.min(target.distanceTo(shoulder), UPPER_ARM + FOREARM - 0.001);
  const dir = scratch.dir.copy(target).sub(shoulder).normalize();
  const cosA = (UPPER_ARM ** 2 + reach ** 2 - FOREARM ** 2) / (2 * UPPER_ARM * reach);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  const pole = scratch.pole.set(side === 'left' ? -0.6 : 0.6, -1, 0.2);
  pole.addScaledVector(dir, -pole.dot(dir)).normalize();
  const elbow = scratch.elbow
    .copy(shoulder)
    .addScaledVector(dir, UPPER_ARM * cosA)
    .addScaledVector(pole, UPPER_ARM * sinA);
  placeBone(bones.upper, shoulder, elbow);
  placeBone(bones.lower, elbow, target);
}

type DriverArmsProps = {
  cabinRef: RefObject<Group | null>;
  handRefs: RefObject<{ left: Group | null; right: Group | null }>;
  layout: CarLayout;
};

export function DriverArms({ cabinRef, handRefs, layout }: DriverArmsProps) {
  const shoulders = useMemo(() => shouldersOf(layout), [layout]);
  const bones = useRef<Record<Side, Bones>>({
    left: { upper: null, lower: null },
    right: { upper: null, lower: null },
  });

  useFrame(() => {
    const cabin = cabinRef.current;
    if (!cabin) return;
    cabin.updateWorldMatrix(true, true);
    (['left', 'right'] as const).forEach((side) => {
      const hand = handRefs.current[side];
      if (hand) solveArm(shoulders[side], side, hand, cabin, bones.current[side]);
    });
  });

  return (['left', 'right'] as const).flatMap((side) =>
    (['upper', 'lower'] as const).map((part) => (
      <mesh
        key={`${side}-${part}`}
        castShadow
        ref={(mesh) => {
          bones.current[side][part] = mesh;
        }}
      >
        <cylinderGeometry args={[part === 'upper' ? 0.04 : 0.033, 0.03, 1, 8]} />
        <meshStandardMaterial color="#27313f" roughness={0.95} />
      </mesh>
    )),
  );
}
