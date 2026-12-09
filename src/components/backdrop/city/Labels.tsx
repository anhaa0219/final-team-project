'use client';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import type { Sprite } from 'three';
import { labelMaterial } from './labelArt';
import type { UbLabel } from './ubCity';

const SCREEN_HEIGHT = 0.03; // fraction-ish of the view height, whatever the distance
const SHOW = { near: 28, far: 430, fade: 80 };
const MAX_SIDEWAYS = 320; // names further off the avenue would only clutter the view

/** Fades labels in as they come into range and out as the car passes them. */
function fadeLabels(sprites: (Sprite | null)[]) {
  for (const sprite of sprites) {
    if (!sprite) continue;
    const e = sprite.matrixWorld.elements;
    const distance = Math.hypot(e[12], e[14]);
    const fadeIn = Math.min(1, Math.max(0, (SHOW.far - distance) / SHOW.fade));
    const fadeOut = Math.min(1, Math.max(0, (distance - SHOW.near) / 25));
    const opacity = fadeIn * fadeOut;
    sprite.material.opacity = opacity;
    sprite.visible = opacity > 0.01;
  }
}

/** Floating name tags over the landmarks and towers of one chunk. */
export function Labels({ labels, start }: { labels: UbLabel[]; start: number }) {
  const items = useMemo(
    () =>
      labels
        .filter((label) => Math.abs(label.x) < MAX_SIDEWAYS)
        .map((label) => ({ label, ...labelMaterial(label.n) })),
    [labels],
  );
  const sprites = useRef<(Sprite | null)[]>([]);

  useEffect(
    () => () =>
      items.forEach(({ material }) => {
        material.map?.dispose();
        material.dispose();
      }),
    [items],
  );
  useFrame(() => fadeLabels(sprites.current));

  return items.map(({ label, material, aspect }, i) => (
    <sprite
      key={`${label.n}:${label.s}`}
      ref={(sprite) => {
        sprites.current[i] = sprite;
      }}
      material={material}
      position={[label.x, label.y, -(label.s - start)]}
      scale={[SCREEN_HEIGHT * aspect, SCREEN_HEIGHT, 1]}
      center={[0.5, 0]}
      renderOrder={20}
    />
  ));
}
