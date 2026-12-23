import * as THREE from 'three';
import { box, material } from '@/lib/scene/box';

/** A repeatable stream of numbers in [0, 1): the same seed always draws the same town. */
export function seededRandom(seed: number) {
  let state = seed;
  return () => (state = (state * 9301 + 49297) % 233280) / 233280;
}

/** Plants trees in `group`; they share their materials. */
export function treePlanter(group: THREE.Group, random: () => number) {
  const leaves = material('#4f8c3a');
  const trunk = material('#5b4231');
  return (x: number, z: number, scale: number) => {
    group.add(box([0.25, 2.4 * scale, 0.25], trunk, [x, 1.2 * scale, z]));
    for (let i = 0; i < 3; i++) {
      const radius = (1 - i * 0.18) * scale;
      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, 1), leaves);
      const [dx, dz] = [(random() - 0.5) * 0.5, (random() - 0.5) * 0.5];
      crown.position.set(x + dx, (2.6 + i * 0.7) * scale, z + dz);
      crown.castShadow = true;
      group.add(crown);
    }
  };
}
