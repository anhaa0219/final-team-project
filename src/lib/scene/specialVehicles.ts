import * as THREE from 'three';
import { box, material } from '@/lib/scene/box';
import type { CarView } from '@/lib/scene/carModel';
import { addLights, addWheel } from '@/lib/scene/vehicles';

const GLASS = new THREE.MeshPhysicalMaterial({ color: '#2c3e52', roughness: 0.08, metalness: 0.4 });
const TRIM = material('#15171b', { roughness: 0.55 });

function cab(group: THREE.Group, paint: THREE.Material, front: number) {
  group.add(box([2.4, 2.1, 2.2], paint, [0, 2.0, front + 1.1]));
  group.add(box([2.1, 0.9, 0.05], GLASS, [0, 2.45, front - 0.01], false));
}

// Чиргүүлтэй цистерн (тягач + хагас чиргүүл), урт ~13 м
export function makeTanker(color: string): CarView {
  const group = new THREE.Group();
  const paint = material(color, { roughness: 0.45, metalness: 0.3 });
  const steel = material('#c7ccd3', { roughness: 0.25, metalness: 0.85 });
  group.add(box([2.2, 0.3, 12.6], TRIM, [0, 0.8, 0.2]));
  cab(group, paint, -6.2);
  const tank = new THREE.Mesh(
    new THREE.CylinderGeometry(1.2, 1.2, 9, 24).rotateX(Math.PI / 2),
    steel,
  );
  tank.position.set(0, 2.25, 1.8);
  tank.castShadow = true;
  group.add(tank);
  const wheels: THREE.Object3D[] = [];
  for (const z of [-5.0, -2.8, 3.4, 4.6, 5.8])
    for (const x of [-1.0, 1.0]) addWheel(group, wheels, 0.5, x, z, 0.36);
  const { blinkLeft, blinkRight } = addLights(group, -6.22, 6.5, 1.2, 1.2);
  return { group, wheels, blinkLeft, blinkRight, wheelRadius: 0.5, roofHeight: 3.5 };
}

// Микроавтобус (16 хүртэл суудалтай), урт ~6 м
export function makeVan(color: string): CarView {
  const group = new THREE.Group();
  const paint = material(color, { roughness: 0.4, metalness: 0.3 });
  group.add(box([2.0, 1.1, 5.8], paint, [0, 0.95, 0]));
  group.add(box([2.0, 1.0, 4.6], paint, [0, 2.0, 0.6]));
  for (const sx of [-1, 1]) group.add(box([0.04, 0.6, 3.8], GLASS, [sx * 1.01, 2.1, 0.8], false));
  group.add(box([1.8, 0.8, 0.05], GLASS, [0, 2.0, -1.72], false));
  const wheels: THREE.Object3D[] = [];
  for (const z of [-1.9, 1.9]) for (const x of [-0.85, 0.85]) addWheel(group, wheels, 0.4, x, z);
  const { blinkLeft, blinkRight } = addLights(group, -2.91, 2.91, 1.0, 1.0);
  return { group, wheels, blinkLeft, blinkRight, wheelRadius: 0.4, roofHeight: 2.6 };
}

// Хос үетэй (холбогч) автобус, урт ~18 м
export function makeArticulatedBus(color: string): CarView {
  const group = new THREE.Group();
  const paint = material(color, { roughness: 0.45, metalness: 0.2 });
  const white = material('#f4f4f4', { roughness: 0.6 });
  for (const [z, len] of [
    [-4.4, 8.4],
    [5.1, 8.0],
  ]) {
    group.add(box([2.5, 1.2, len], paint, [0, 0.95, z]));
    group.add(box([2.5, 1.5, len], white, [0, 2.3, z]));
    for (const sx of [-1, 1])
      group.add(box([0.04, 1.0, len - 1], GLASS, [sx * 1.26, 2.35, z], false));
  }
  group.add(box([2.3, 2.6, 1.1], TRIM, [0, 1.75, 0.6]));
  group.add(box([2.3, 1.6, 0.05], GLASS, [0, 2.1, -8.62], false));
  const wheels: THREE.Object3D[] = [];
  for (const z of [-6.8, -1.6, 7.2])
    for (const x of [-1.0, 1.0]) addWheel(group, wheels, 0.5, x, z, 0.34);
  const { blinkLeft, blinkRight } = addLights(group, -8.62, 9.12, 1.25, 0.8);
  return { group, wheels, blinkLeft, blinkRight, wheelRadius: 0.5, roofHeight: 3.2 };
}

// Дугуйт трактор: том хойд дугуй, бүхээг
export function makeTractor(color: string): CarView {
  const group = new THREE.Group();
  const paint = material(color, { roughness: 0.5 });
  group.add(box([1.1, 0.9, 2.6], paint, [0, 1.2, -0.6]));
  group.add(box([1.6, 0.12, 1.4], TRIM, [0, 2.9, 0.9]));
  for (const sx of [-1, 1]) group.add(box([0.06, 1.3, 0.06], TRIM, [sx * 0.75, 2.25, 0.3], false));
  group.add(box([1.4, 0.05, 0.05], TRIM, [0, 2.25, 0.3], false));
  const wheels: THREE.Object3D[] = [];
  addWheel(group, wheels, 0.45, -0.75, -1.5, 0.3);
  addWheel(group, wheels, 0.45, 0.75, -1.5, 0.3);
  addWheel(group, wheels, 0.85, -0.95, 0.9, 0.45);
  addWheel(group, wheels, 0.85, 0.95, 0.9, 0.45);
  const { blinkLeft, blinkRight } = addLights(group, -1.92, 1.6, 0.75, 1.3);
  return { group, wheels, blinkLeft, blinkRight, wheelRadius: 0.85, roofHeight: 3.0 };
}

const WAGON = 14;

// Галт тэрэг: зүтгүүр ба гурван вагон. Байрлалын цэг нь зүтгүүрийн урд үзүүр
export function makeTrain(color: string): CarView {
  const group = new THREE.Group();
  const engine = material(color, { roughness: 0.45, metalness: 0.3 });
  const wagon = material('#3f5f7a', { roughness: 0.6 });
  const stripe = material('#f2c230');
  for (let i = 0; i < 4; i++) {
    const z = WAGON / 2 + i * (WAGON + 0.8);
    group.add(box([2.5, 0.6, WAGON - 1], TRIM, [0, 0.6, z]));
    group.add(box([2.9, 2.9, WAGON], i === 0 ? engine : wagon, [0, 2.35, z]));
    group.add(box([2.94, 0.3, WAGON], stripe, [0, 1.6, z], false));
    group.add(box([2.94, 0.8, WAGON - 2.4], GLASS, [0, 2.9, z], false));
  }
  group.add(box([2.2, 0.9, 0.06], GLASS, [0, 2.9, -0.02], false));
  for (const x of [-0.9, 0.9]) {
    const lamp = material('#ffffff', { emissive: '#fff3c0', emissiveIntensity: 2 });
    group.add(box([0.35, 0.35, 0.08], lamp, [x, 1.3, -0.03], false));
  }
  const dark = material('#222222');
  return {
    group,
    wheels: [],
    blinkLeft: dark,
    blinkRight: dark,
    wheelRadius: 0.5,
    roofHeight: 4,
  };
}
