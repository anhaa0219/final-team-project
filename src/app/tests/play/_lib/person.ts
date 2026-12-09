import * as THREE from 'three';
import { material } from '@/app/tests/play/_lib/box';

type Limb = { root: THREE.Group; joint: THREE.Group; end: number };
export type PersonView = {
  group: THREE.Group;
  head: THREE.Group;
  arms: [Limb, Limb];
  legs: Limb[];
  animate: (phase: number, walking: number) => void;
};
type PersonLook = { shirt: string; pants?: string; skin?: string; hair?: string };

function capsule(radius: number, length: number, mat: THREE.Material, y: number) {
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 4, 10), mat);
  mesh.position.y = y;
  mesh.castShadow = true;
  return mesh;
}

// Доош унжсан мөч: мөр/гуя (root) → тохой/өвдөг (joint)
function limb(
  upper: number,
  lower: number,
  radius: number,
  upperMat: THREE.Material,
  lowerMat: THREE.Material,
): Limb {
  const root = new THREE.Group();
  root.add(capsule(radius, upper, upperMat, -upper / 2 - radius * 0.5));
  const joint = new THREE.Group();
  joint.position.y = -upper - radius;
  joint.add(capsule(radius * 0.85, lower, lowerMat, -lower / 2 - radius * 0.5));
  root.add(joint);
  return { root, joint, end: -lower - radius * 1.5 };
}

// Үе мөчтэй хүн: алхахдаа хөл, гараа савлана
export function makePerson(look: PersonLook): PersonView {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);
  const skin = material(look.skin ?? '#e0b08a', { roughness: 0.65 });
  const shirt = material(look.shirt);
  const pants = material(look.pants ?? '#1f2a3d', { roughness: 0.9 });
  const legs = [-1, 1].map((sx) => {
    const leg = limb(0.34, 0.33, 0.075, pants, pants);
    leg.root.position.set(sx * 0.1, 0.86, 0);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 0.25), material('#1a1a1a'));
    foot.position.set(0, leg.end + 0.02, -0.05);
    leg.joint.add(foot);
    body.add(leg.root);
    return leg;
  });
  const torso = capsule(0.16, 0.3, shirt, 1.27);
  torso.scale.set(1.12, 1, 0.68);
  body.add(torso, capsule(0.11, 0.16, pants, 0.97));
  const head = new THREE.Group();
  head.position.y = 1.67;
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 12), skin);
  face.scale.set(0.92, 1.12, 1);
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.112, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
    material(look.hair ?? '#2a1d14'),
  );
  hair.position.set(0, 0.015, 0.01);
  hair.rotation.x = 0.5;
  head.add(face, hair);
  body.add(head);
  const arms = [-1, 1].map((sx) => {
    const arm = limb(0.24, 0.22, 0.048, shirt, skin);
    arm.root.position.set(sx * 0.215, 1.47, 0);
    arm.root.rotation.z = sx * 0.08;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), skin);
    hand.position.y = arm.end + 0.01;
    arm.joint.add(hand);
    body.add(arm.root);
    return arm;
  }) as [Limb, Limb];
  const animate = (phase: number, walking: number) => {
    const swing = Math.sin(phase);
    legs.forEach((leg, k) => {
      leg.root.rotation.x = (k ? -swing : swing) * 0.42 * walking;
      leg.joint.rotation.x = -Math.max(0, k ? swing : -swing) * 0.6 * walking;
    });
    arms.forEach((arm, k) => {
      arm.root.rotation.x = (k ? swing : -swing) * 0.38 * walking;
      arm.joint.rotation.x = 0.25;
    });
    body.position.y = Math.abs(Math.cos(phase)) * 0.035 * walking;
  };
  animate(0, 0);
  return { group, head, arms, legs, animate };
}
