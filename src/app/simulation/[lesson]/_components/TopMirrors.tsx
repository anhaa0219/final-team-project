'use client';
import { RoundedBox, useFBO } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { useRenderTier } from '../_hooks/useRenderTier';
import { MeshBasicMaterial, type Group, type PerspectiveCamera } from 'three';
import type { CarLayout } from '../_lib/carLayout';

type MirrorSpec = {
  camera: keyof CarLayout['mirrors']; // where the mirror "looks from"
  turn: number; // camera yaw; π looks straight back
  fov: number;
  size: [number, number]; // on-screen glass size, metres at STRIP_DISTANCE
  at: [number, number]; // glass centre relative to the eye's view axis
};

const STRIP_DISTANCE = 0.3;
const MIRROR_VIEW_M = 450;
const BEZEL = new MeshBasicMaterial({ color: '#0a0a0b', depthTest: false });
// Left wing, rear-view, right wing — side mirrors look back and slightly outward.
const MIRRORS: MirrorSpec[] = [
  {
    camera: 'left',
    turn: Math.PI - 0.2,
    fov: 30,
    size: [0.092, 0.054],
    at: [-0.24, 0.17],
  },
  { camera: 'rear', turn: Math.PI, fov: 19, size: [0.18, 0.046], at: [0, 0.176] },
  {
    camera: 'right',
    turn: Math.PI + 0.2,
    fov: 30,
    size: [0.092, 0.054],
    at: [0.24, 0.17],
  },
];

/**
 * Three live mirrors along the top of the view. Each frame one mirror camera renders the world
 * behind the car into a small texture, so each mirror refreshes every third frame.
 */
export function TopMirrors({ layout }: { layout: CarLayout }) {
  const left = useFBO(200, 116);
  const rear = useFBO(400, 106);
  const right = useFBO(200, 116);
  const targets = [left, rear, right];
  const cameras = useRef<(PerspectiveCamera | null)[]>([null, null, null]);
  const strip = useRef<Group>(null);
  const turn = useRef(0);
  const frame = useRef(0);
  const tier = useRenderTier();
  const mirrorView = Math.min(MIRROR_VIEW_M, tier.viewM ?? MIRROR_VIEW_M);

  useFrame(({ gl, scene }) => {
    frame.current += 1;
    if (frame.current % tier.mirrorEvery !== 0) return; // low tier: every other frame
    const index = turn.current;
    turn.current = (index + 1) % MIRRORS.length;
    const camera = cameras.current[index];
    if (!camera || !strip.current) return;
    strip.current.visible = false; // never draw a mirror into its own texture
    const shadowsAuto = gl.shadowMap.autoUpdate;
    gl.shadowMap.autoUpdate = false; // reuse this frame's shadow map
    gl.setRenderTarget(targets[index]);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    gl.shadowMap.autoUpdate = shadowsAuto;
    strip.current.visible = true;
  });

  return (
    <group>
      {MIRRORS.map((mirror, i) => (
        <perspectiveCamera
          key={i}
          ref={(camera) => {
            cameras.current[i] = camera;
          }}
          args={[mirror.fov, mirror.size[0] / mirror.size[1], 0.1, mirrorView]}
          position={layout.mirrors[mirror.camera]}
          rotation={[0, mirror.turn, 0]}
        />
      ))}
      <group ref={strip} position={layout.eye} rotation={layout.eyeRotation}>
        {MIRRORS.map((mirror, i) => (
          <group key={i} position={[mirror.at[0], mirror.at[1], -STRIP_DISTANCE]}>
            <RoundedBox
              args={[mirror.size[0] + 0.012, mirror.size[1] + 0.012, 0.004]}
              radius={0.006}
              material={BEZEL}
              renderOrder={10}
            />
            {/* mirrored left↔right, like real glass */}
            <mesh position={[0, 0, 0.003]} scale={[-1, 1, 1]} renderOrder={11}>
              <planeGeometry args={mirror.size} />
              <meshBasicMaterial map={targets[i].texture} depthTest={false} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
