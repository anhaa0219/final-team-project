import * as THREE from 'three';
import { box, material } from '@/lib/scene/box';

const GLASS = material('#9cc4dc', { transparent: true, opacity: 0.4, roughness: 0.1 });

/** A shelter with a bench on the footway. */
export function makeBusStop() {
  const stop = new THREE.Group();
  const frame = material('#2f6f4f', { metalness: 0.3, roughness: 0.5 });
  const wood = material('#9b6a3c');
  stop.add(box([1.5, 0.12, 4.6], frame, [1.5, 2.5, 0]));
  stop.add(box([0.05, 1.8, 4.2], GLASS, [2.15, 1.35, 0], false));
  for (const z of [-2.1, 2.1]) {
    stop.add(box([0.1, 2.5, 0.1], frame, [2.15, 1.25, z]));
    stop.add(box([0.1, 2.5, 0.1], frame, [1, 1.25, z]));
  }
  stop.add(box([0.45, 0.08, 3], wood, [1.85, 0.6, 0]));
  for (const z of [-1.2, 1.2]) stop.add(box([0.35, 0.45, 0.08], frame, [1.85, 0.38, z]));
  return stop;
}
