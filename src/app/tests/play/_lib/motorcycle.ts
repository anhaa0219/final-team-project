import * as THREE from 'three';
import { box, material } from '@/app/tests/play/_lib/box';
import type { CarView } from '@/app/tests/play/_lib/carModel';
import { makePerson } from '@/app/tests/play/_lib/person';
import { addWheel } from '@/app/tests/play/_lib/vehicles';
import type { Passenger } from '@/app/tests/_lib/types';

// Суусан хүн: гуя урагш, шилбэ доош, гар жолоо руу. helmet — хамгаалах малгайн өнгө
function makeRider(shirt: string, helmet: string | null, reach: number) {
  const person = makePerson({ shirt, pants: '#2b3445' });
  for (const leg of person.legs) {
    leg.root.rotation.x = 1.35;
    leg.joint.rotation.x = -1.45;
  }
  for (const arm of person.arms) {
    arm.root.rotation.x = reach;
    arm.joint.rotation.x = 0.35;
  }
  if (helmet) {
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 18, 14),
      material(helmet, { roughness: 0.3 }),
    );
    shell.scale.set(1, 1.05, 1.1);
    shell.position.y = 0.02;
    shell.castShadow = true;
    const visor = new THREE.Mesh(
      new THREE.SphereGeometry(0.162, 16, 8, -0.9, 1.8, 1.2, 0.6),
      material('#1b2633', { roughness: 0.1 }),
    );
    visor.rotation.y = Math.PI;
    person.head.add(shell, visor);
  }
  return person.group;
}

// Мотоцикл жолоочтой. passenger: 'helmet' — малгайтай зорчигч, 'bare' — малгайгүй зорчигч
export function makeMotorcycle(color: string, passenger?: Passenger): CarView {
  const group = new THREE.Group();
  const paint = material(color, { roughness: 0.35, metalness: 0.4 });
  const chrome = material('#c7ccd3', { metalness: 0.9, roughness: 0.25 });
  const wheels: THREE.Object3D[] = [];
  addWheel(group, wheels, 0.32, 0, -0.72, 0.12);
  addWheel(group, wheels, 0.32, 0, 0.72, 0.14);
  group.add(box([0.3, 0.26, 0.62], paint, [0, 0.82, -0.2]));
  group.add(box([0.3, 0.32, 0.42], material('#3a3d42', { metalness: 0.6 }), [0, 0.48, 0.02]));
  group.add(box([0.28, 0.1, 0.8], material('#1a1a1a'), [0, 0.88, 0.38]));
  group.add(box([0.26, 0.08, 0.5], paint, [0, 0.62, 0.78]));
  group.add(box([0.06, 0.06, 0.9], chrome, [0.18, 0.4, 0.4]));
  const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.75, 8), chrome);
  fork.position.set(0, 0.66, -0.66);
  fork.rotation.x = -0.35;
  group.add(fork, box([0.72, 0.04, 0.04], chrome, [0, 1.06, -0.52]));
  const head = material('#f4f7fa', { emissive: '#fff3c0', emissiveIntensity: 0.8 });
  group.add(box([0.18, 0.16, 0.08], head, [0, 0.95, -0.82], false));
  group.add(
    box([0.16, 0.08, 0.05], material('#7a0d0d', { emissive: '#ff2020' }), [0, 0.7, 1.04], false),
  );
  const blinkLeft = material('#7a4b00', { emissive: '#ffa000', emissiveIntensity: 0 });
  const blinkRight = blinkLeft.clone();
  for (const sx of [-1, 1]) {
    const blink = sx < 0 ? blinkLeft : blinkRight;
    group.add(box([0.07, 0.05, 0.05], blink, [sx * 0.38, 1.06, -0.52], false));
    group.add(box([0.06, 0.05, 0.05], blink, [sx * 0.16, 0.72, 1.04], false));
  }
  const rider = makeRider('#7b2d26', '#d62828', 1.05);
  rider.position.set(0, 0.02, 0.22);
  group.add(rider);
  if (passenger) {
    const back = makeRider('#c06c84', passenger === 'helmet' ? '#f4f4f4' : null, 0.5);
    back.position.set(0, 0.1, 0.66);
    group.add(back);
  }
  return { group, wheels, blinkLeft, blinkRight, wheelRadius: 0.32, roofHeight: 1.9 };
}
