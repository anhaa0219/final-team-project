'use client';
import { useFBO } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useRef } from 'react';
import { Vector3, type Group, type Mesh, type PerspectiveCamera } from 'three';
import { useRenderTier } from '../_hooks/useRenderTier';
import type { CarLayout, MirrorSide } from '../_lib/carLayout';

type MirrorSpec = { side: MirrorSide; turn: number; fov: number; pixels: [number, number] };

// Side mirrors look back and slightly outward; the rear-view mirror straight back.
const MIRRORS: MirrorSpec[] = [
  { side: 'left', turn: Math.PI - 0.2, fov: 30, pixels: [256, 200] },
  { side: 'rear', turn: Math.PI, fov: 19, pixels: [512, 144] },
  { side: 'right', turn: Math.PI + 0.2, fov: 30, pixels: [256, 200] },
];
const MIRROR_VIEW_M = 450;
const TOWARD_EYE_M = 0.012; // sits just in front of the model's own glass

/**
 * Live pictures on the car's real mirror glass (cockpit view): both wing mirrors and the
 * rear-view mirror. One mirror is redrawn at a time, as often as the render tier allows, and
 * none behind the briefing and result cards.
 */
export function CarMirrors({ layout }: { layout: CarLayout }) {
  const tier = useRenderTier();
  const sizes = MIRRORS.map(({ pixels }) => pixels.map((n) => Math.round(n * tier.mirrorScale)));
  const left = useFBO(sizes[0][0], sizes[0][1]);
  const rear = useFBO(sizes[1][0], sizes[1][1]);
  const right = useFBO(sizes[2][0], sizes[2][1]);
  const targets = [left, rear, right];
  const cameras = useRef<(PerspectiveCamera | null)[]>([null, null, null]);
  const panes = useRef<(Mesh | null)[]>([null, null, null]);
  const glass = useRef<Group>(null);
  const clock = useRef({ next: 0, since: 0 });
  const mirrorView = Math.min(MIRROR_VIEW_M, tier.viewM ?? MIRROR_VIEW_M);

  // Each pane faces the driver's eye, like glass angled for the driver.
  useLayoutEffect(() => {
    for (const pane of panes.current) {
      if (!pane?.parent) continue;
      pane.parent.updateWorldMatrix(true, false);
      pane.lookAt(pane.parent.localToWorld(new Vector3(...layout.eye)));
    }
  }, [layout]);

  useFrame(({ gl, scene }, delta) => {
    if (tier.mirrorHz === 0 || !glass.current) return;
    const state = clock.current;
    state.since += delta;
    if (tier.mirrorHz !== null && state.since < 1 / tier.mirrorHz) return;
    state.since = 0;
    const index = state.next;
    state.next = (index + 1) % MIRRORS.length;
    const camera = cameras.current[index];
    if (!camera) return;
    glass.current.visible = false; // never draw a mirror into a mirror
    const shadowsAuto = gl.shadowMap.autoUpdate;
    gl.shadowMap.autoUpdate = false; // reuse this frame's shadow map
    gl.setRenderTarget(targets[index]);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    gl.shadowMap.autoUpdate = shadowsAuto;
    glass.current.visible = true;
  });

  return (
    <group>
      {MIRRORS.map((mirror, i) => (
        <perspectiveCamera
          key={mirror.side}
          ref={(camera) => {
            cameras.current[i] = camera;
          }}
          args={[mirror.fov, mirror.pixels[0] / mirror.pixels[1], 0.1, mirrorView]}
          position={layout.mirrors[mirror.side]}
          rotation={[0, mirror.turn, 0]}
        />
      ))}
      <group ref={glass}>
        {MIRRORS.map((mirror, i) => {
          const { at, size } = layout.glass[mirror.side];
          return (
            <mesh
              key={mirror.side}
              ref={(pane) => {
                panes.current[i] = pane;
              }}
              position={towardEye(at, layout.eye)}
            >
              <planeGeometry args={size} />
              {/* mirrored left↔right, like real glass */}
              <meshBasicMaterial map={targets[i].texture} map-repeat-x={-1} map-offset-x={1} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

/** A point moved a little from `at` toward the eye, so the pane covers the model's glass. */
function towardEye(at: [number, number, number], eye: [number, number, number]) {
  const offset = new Vector3(...eye).sub(new Vector3(...at)).setLength(TOWARD_EYE_M);
  return new Vector3(...at).add(offset);
}
