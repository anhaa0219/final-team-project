import * as THREE from 'three';
import { box, material } from '@/app/tests/play/_lib/box';
import type { CarView } from '@/app/tests/play/_lib/carModel';

const GLASS = new THREE.MeshPhysicalMaterial({ color: '#2c3e52', roughness: 0.08, metalness: 0.4 });
const TRIM = material('#15171b', { roughness: 0.55 });

// Дугуй: x тэнхлэгээр эргэдэг, обудтай
export function addWheel(
  group: THREE.Group,
  wheels: THREE.Object3D[],
  r: number,
  x: number,
  z: number,
  width = 0.3,
) {
  const wheel = new THREE.Group();
  const tire = new THREE.Mesh(
    new THREE.CylinderGeometry(r, r, width, 20).rotateZ(Math.PI / 2),
    material('#191a1c', { roughness: 0.92 }),
  );
  tire.castShadow = true;
  const rim = material('#b9bec5', { metalness: 0.8, roughness: 0.3 });
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 0.55, r * 0.55, width + 0.02, 10).rotateZ(Math.PI / 2),
    rim,
  );
  wheel.add(tire, hub, box([width + 0.03, 0.06, r * 1.05], rim, [0, 0, 0], false));
  wheel.position.set(x, r, z);
  group.add(wheel);
  wheels.push(wheel);
}

// Урд гэрэл, арын гэрэл, эргэх дохио. front/back — урд, хойд талын z, half — хагас өргөн
export function addLights(
  group: THREE.Group,
  front: number,
  back: number,
  half: number,
  y: number,
) {
  const head = material('#f4f7fa', { emissive: '#fff3c0', emissiveIntensity: 0.6 });
  const tail = material('#7a0d0d', { emissive: '#ff2020', emissiveIntensity: 0.4 });
  const blinkLeft = material('#7a4b00', { emissive: '#ffa000', emissiveIntensity: 0 });
  const blinkRight = blinkLeft.clone();
  for (const sx of [-1, 1]) {
    const blink = sx < 0 ? blinkLeft : blinkRight;
    group.add(box([0.36, 0.2, 0.08], head, [sx * (half - 0.4), y, front], false));
    group.add(box([0.2, 0.3, 0.08], tail, [sx * (half - 0.2), y + 0.1, back], false));
    group.add(box([0.2, 0.14, 0.1], blink, [sx * (half - 0.08), y, front], false));
    group.add(box([0.2, 0.14, 0.1], blink, [sx * (half - 0.2), y + 0.4, back], false));
  }
  return { blinkLeft, blinkRight };
}

// Ачааны автомашин: бүхээг + хайрцаган тэвш, 6 дугуй (урт ~8 м)
export function makeTruck(color: string): CarView {
  const group = new THREE.Group();
  const paint = material(color, { roughness: 0.45, metalness: 0.3 });
  const cargo = material('#eef0f2', { roughness: 0.7 });
  group.add(box([2.2, 0.3, 7.4], TRIM, [0, 0.75, -0.1]));
  group.add(box([2.4, 2.0, 2.0], paint, [0, 1.95, -2.9]));
  group.add(box([2.1, 0.85, 0.05], GLASS, [0, 2.4, -3.91], false));
  for (const sx of [-1, 1]) group.add(box([0.05, 0.7, 1.1], GLASS, [sx * 1.21, 2.45, -3.0], false));
  group.add(box([2.5, 2.7, 5.3], cargo, [0, 2.35, 0.95]));
  group.add(box([2.45, 0.25, 0.15], TRIM, [0, 0.75, -3.95], false));
  group.add(
    box([2.3, 0.08, 0.6], material('#c9a227', { emissive: '#3a2c00' }), [0, 1.0, 3.62], false),
  );
  const wheels: THREE.Object3D[] = [];
  for (const z of [-2.6, 1.5, 2.6])
    for (const x of [-1.0, 1.0]) addWheel(group, wheels, 0.5, x, z, 0.36);
  const { blinkLeft, blinkRight } = addLights(group, -3.96, 3.62, 1.2, 1.2);
  return { group, wheels, blinkLeft, blinkRight, wheelRadius: 0.5, roofHeight: 3.7 };
}

// Хотын автобус: урт их бие, хажуугийн цонхны зурвас, баруун талд хаалга (урт ~11 м)
export function makeBus(color: string): CarView {
  const group = new THREE.Group();
  const paint = material(color, { roughness: 0.45, metalness: 0.2 });
  const white = material('#f4f4f4', { roughness: 0.6 });
  group.add(box([2.5, 1.2, 11], paint, [0, 0.95, 0]));
  group.add(box([2.5, 1.5, 11], white, [0, 2.3, 0]));
  group.add(box([2.3, 0.1, 10.6], white, [0, 3.1, 0]));
  for (const sx of [-1, 1]) group.add(box([0.04, 1.0, 9.4], GLASS, [sx * 1.26, 2.35, 0.3], false));
  group.add(box([2.3, 1.6, 0.05], GLASS, [0, 2.1, -5.51], false));
  group.add(box([2.3, 0.9, 0.05], GLASS, [0, 2.5, 5.51], false));
  group.add(
    box(
      [2.0, 0.3, 0.06],
      material('#111111', { emissive: '#ff8a00', emissiveIntensity: 0.6 }),
      [0, 3.0, -5.53],
      false,
    ),
  );
  for (const z of [-3.9, 1.2]) group.add(box([0.05, 2.4, 1.1], TRIM, [1.27, 1.65, z], false));
  const wheels: THREE.Object3D[] = [];
  for (const z of [-3.6, 3.3])
    for (const x of [-1.0, 1.0]) addWheel(group, wheels, 0.5, x, z, 0.34);
  const { blinkLeft, blinkRight } = addLights(group, -5.52, 5.52, 1.25, 0.8);
  return { group, wheels, blinkLeft, blinkRight, wheelRadius: 0.5, roofHeight: 3.2 };
}
