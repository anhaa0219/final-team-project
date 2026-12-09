import * as THREE from 'three';
import { box, material } from '@/app/tests/play/_lib/box';

export const SEAT = new THREE.Vector3(-0.45, 1.5, 0.2); // жолоочийн нүдний байрлал

// Жолоочийн суудлаас харагдах бүхээг: капот, самбар, тулгуур, жолоо
export function makeCockpit(color: string) {
  const group = new THREE.Group();
  const dash = material('#23272f', { roughness: 0.9 });
  const trimMat = material('#3a404c', { roughness: 0.7 });
  group.add(
    box(
      [1.8, 0.12, 1.4],
      material(color, { metalness: 0.5, roughness: 0.35 }),
      [0, 0.92, -1.7],
      false,
    ),
  );
  group.add(box([2.0, 0.3, 0.55], dash, [0, 0.98, -0.95], false));
  group.add(box([2.0, 0.05, 0.08], trimMat, [0, 1.14, -0.68], false));
  group.add(box([1.85, 0.05, 1.9], material('#4a4744'), [0, 2.12, 0], false));
  for (const sx of [-1, 1]) {
    const from = new THREE.Vector3(sx * 0.95, 1.1, -1.3);
    const to = new THREE.Vector3(sx * 0.88, 2.1, -0.95);
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.04, from.distanceTo(to), 8),
      dash,
    );
    pillar.position.copy(from).add(to).multiplyScalar(0.5);
    pillar.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      to.clone().sub(from).normalize(),
    );
    group.add(pillar);
  }
  const wheel = new THREE.Group();
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.028, 8, 28), material('#15171c')));
  wheel.add(box([0.38, 0.035, 0.03], trimMat, [0, 0, 0], false));
  wheel.add(box([0.035, 0.2, 0.03], trimMat, [0, -0.1, 0], false));
  const column = new THREE.Group();
  column.position.set(-0.45, 1.02, -0.8);
  column.rotation.x = -0.45;
  column.add(wheel);
  group.add(column);
  return group;
}
