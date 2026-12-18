'use client';
import { useFrame, useThree, type RootState } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import type { Fog, PerspectiveCamera, Texture } from 'three';
import { useRenderTier } from '../_hooks/useRenderTier';
import { isFrameDue, type RenderTier } from '../_lib/renderTiers';

const TEXTURE_KEYS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap'] as const;
// The values each fog and texture came with, so a higher tier can give them back.
const ownFog = new WeakMap<Fog, { near: number; far: number }>();
const ownAnisotropy = new WeakMap<Texture, number>();
const FULL_VIEW_M = 1500; // the drive cameras' own range

type Seen = { textures: number; tier: RenderTier | null };

/** Shorter camera range and fog, and softer texture filtering, for the tier. */
function applyTier({ camera, scene, gl }: RootState, tier: RenderTier, seen: Seen) {
  const view = tier.viewM ?? FULL_VIEW_M;
  const lens = camera as PerspectiveCamera;
  if (lens.far !== view) {
    lens.far = view;
    lens.updateProjectionMatrix();
  }
  const fog = scene.fog;
  if (fog && 'isFog' in fog) {
    const own = ownFog.get(fog) ?? { near: fog.near, far: fog.far };
    ownFog.set(fog, own);
    fog.far = Math.min(own.far, view);
    fog.near = Math.min(own.near, fog.far * 0.4);
  }
  // Re-clamp texture filtering only when new textures were uploaded or the tier changed.
  if (gl.info.memory.textures === seen.textures && seen.tier === tier) return;
  seen.textures = gl.info.memory.textures;
  seen.tier = tier;
  scene.traverse((object) => {
    if (!('material' in object)) return;
    for (const material of [object.material].flat() as Record<string, unknown>[]) {
      for (const key of TEXTURE_KEYS) {
        const texture = material[key] as Texture | null | undefined;
        if (!texture?.isTexture) continue;
        const own = ownAnisotropy.get(texture) ?? texture.anisotropy;
        ownAnisotropy.set(texture, own);
        const wanted = Math.min(own, tier.anisotropy);
        if (texture.anisotropy === wanted) continue;
        texture.anisotropy = wanted;
        texture.needsUpdate = true;
      }
    }
  });
}

/**
 * Applies the render tier inside the canvas: a shorter view (camera range and fog) on low and
 * medium, softer texture filtering, and a frame cap that only asks for a frame when it is due.
 */
export function RenderTuning({ fps }: { fps: number | null }) {
  const tier = useRenderTier();
  const invalidate = useThree((state) => state.invalidate);
  const seen = useRef<Seen>({ textures: -1, tier: null });

  // Frame cap: with frameloop "demand", draw only when a frame is due.
  useEffect(() => {
    if (fps === null) return;
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      if (isFrameDue(now - last, fps)) {
        last = now;
        invalidate();
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [fps, invalidate]);

  useFrame((state) => applyTier(state, tier, seen.current));

  return null;
}
