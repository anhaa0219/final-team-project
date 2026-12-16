'use client';
import { useMemo, type RefObject } from 'react';
import { makeSign } from '@/lib/scene/signs';
import { useCanvasTexture } from '../_hooks/useCanvasTexture';
import type { LevelCourse } from '../_lib/levelCourse';
import type { Session } from '../_lib/session';
import { AmberBeacon } from './AmberBeacon';
import { BarrierLeg } from './BarrierLeg';

const WIDTH_M = 2.6; // across the lane (3.5 m) with room to spare
const DEPTH_M = 2.2; // the fenced-off piece of road behind the front board
const BOARD_H = 0.32;
const BOARD_Y = 0.95;
const FRONT_Z = 1.0; // traffic comes from +z
const SIGN_SCALE = 0.7;
const SIGN_PLATE_Y = 2.35; // where makeSign puts its plate on the pole
const SIGN_Y = 1.5; // plate centre above the road, just over the board

/** Red and white stripes leaning 45° once stretched over a WIDTH_M × BOARD_H board. */
function drawStripes(ctx: CanvasRenderingContext2D, size: number) {
  ctx.fillStyle = '#f4f4f4';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#d6201b';
  const stripeM = 0.3;
  const px = (x: number) => (x / WIDTH_M) * size;
  const py = (y: number) => size - (y / BOARD_H) * size;
  for (let start = -BOARD_H; start < WIDTH_M; start += stripeM * 2) {
    ctx.beginPath();
    ctx.moveTo(px(start), py(0));
    ctx.lineTo(px(start + stripeM), py(0));
    ctx.lineTo(px(start + stripeM + BOARD_H), py(BOARD_H));
    ctx.lineTo(px(start + BOARD_H), py(BOARD_H));
    ctx.closePath();
    ctx.fill();
  }
}

type WorksBarrierProps = {
  keepSide: 'right' | 'both' | undefined; // the blue sign on it: which side to pass
  hasBeacon: boolean;
  sessionRef: RefObject<Session<LevelCourse>>;
};

/**
 * A road-works barrier filling a lane: a striped front board with a blue "keep right" or "keep
 * left or right" sign, striped side rails and cones fencing the dug-up road behind it.
 */
export function WorksBarrier({ keepSide, hasBeacon, sessionRef }: WorksBarrierProps) {
  const stripes = useCanvasTexture(drawStripes);
  const sign = useMemo(
    () =>
      keepSide
        ? makeSign({
            type: keepSide === 'right' ? 'keepRight' : 'keepBoth',
            x: 0,
            z: 0,
            face: 'south',
          })
        : null,
    [keepSide],
  );
  const half = WIDTH_M / 2;
  const backZ = FRONT_Z - DEPTH_M;
  return (
    <group>
      <mesh position={[0, BOARD_Y, FRONT_Z]} castShadow>
        <boxGeometry args={[WIDTH_M, BOARD_H, 0.04]} />
        <meshStandardMaterial map={stripes} roughness={0.6} />
      </mesh>
      {[-half, half].map((x) => (
        <mesh
          key={x}
          position={[x, BOARD_Y - 0.25, FRONT_Z - DEPTH_M / 2]}
          rotation-y={Math.PI / 2}
        >
          <boxGeometry args={[DEPTH_M, BOARD_H * 0.6, 0.03]} />
          <meshStandardMaterial map={stripes} roughness={0.6} />
        </mesh>
      ))}
      {[-half, half].flatMap((x) =>
        [FRONT_Z, backZ].map((z) => (
          <BarrierLeg key={`${x}${z}`} x={x * 0.9} z={z} height={BOARD_Y} />
        )),
      )}
      {[-0.6, 0.6].map((x) => (
        <mesh key={x} position={[x, 0.36, backZ + 0.3]} castShadow>
          <coneGeometry args={[0.2, 0.7, 10]} />
          <meshStandardMaterial color="#ff6a13" roughness={0.5} />
        </mesh>
      ))}
      {sign && (
        <group
          position={[0, SIGN_Y - SIGN_PLATE_Y * SIGN_SCALE, FRONT_Z - 0.06]}
          scale={SIGN_SCALE}
        >
          <primitive object={sign} />
        </group>
      )}
      {hasBeacon && (
        <AmberBeacon
          sessionRef={sessionRef}
          position={[-half * 0.9, BOARD_Y + BOARD_H / 2, FRONT_Z]}
        />
      )}
    </group>
  );
}
