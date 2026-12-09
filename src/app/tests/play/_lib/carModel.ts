import * as THREE from 'three';
import { box, material } from '@/app/tests/play/_lib/box';
import { makeMotorcycle } from '@/app/tests/play/_lib/motorcycle';
import { makeBus, makeTruck } from '@/app/tests/play/_lib/vehicles';
import type { CarType, Passenger } from '@/app/tests/_lib/types';

export type CarView = {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  blinkLeft: THREE.MeshStandardMaterial;
  blinkRight: THREE.MeshStandardMaterial;
  wheelRadius: number;
  roofHeight: number;
};

const WIDTH = 1.86;
// Хажуугийн профиль [урт (урагш хасах), өндөр]: их бие ба бүхээг
type BodyType = 'sedan' | 'hatch' | 'suv';
const SHAPES: Record<
  BodyType,
  { body: number[][]; cabin: number[][]; wheel: number; roof: number }
> = {
  sedan: {
    body: [
      [-2.3, 0.32],
      [-2.34, 0.7],
      [-1.7, 0.93],
      [0.2, 1.0],
      [2.05, 0.97],
      [2.3, 0.66],
      [2.28, 0.32],
    ],
    cabin: [
      [-1.1, 0.95],
      [-0.3, 1.43],
      [0.8, 1.46],
      [1.6, 0.98],
    ],
    wheel: 0.35,
    roof: 1.48,
  },
  hatch: {
    body: [
      [-2.2, 0.32],
      [-2.27, 0.7],
      [-1.65, 0.94],
      [0.2, 1.02],
      [1.95, 0.98],
      [2.0, 0.32],
    ],
    cabin: [
      [-1.05, 0.96],
      [-0.25, 1.46],
      [1.5, 1.48],
      [1.9, 0.98],
    ],
    wheel: 0.34,
    roof: 1.5,
  },
  suv: {
    body: [
      [-2.3, 0.42],
      [-2.37, 0.9],
      [-1.6, 1.11],
      [0.2, 1.18],
      [2.3, 1.1],
      [2.34, 0.42],
    ],
    cabin: [
      [-1.1, 1.12],
      [-0.35, 1.7],
      [1.9, 1.74],
      [2.2, 1.14],
    ],
    wheel: 0.42,
    roof: 1.76,
  },
};

function extrude(profile: number[][], width: number) {
  const shape = new THREE.Shape();
  profile.forEach(([z, y], i) => (i ? shape.lineTo(-z, y) : shape.moveTo(-z, y)));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width - 0.14,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.06,
    bevelSegments: 3,
  });
  geo.rotateY(Math.PI / 2);
  geo.translate(-(width - 0.14) / 2, 0, 0);
  geo.computeVertexNormals();
  return geo;
}

export function makeCar(color: string, type: CarType = 'sedan', passenger?: Passenger): CarView {
  if (type === 'truck') return makeTruck(color);
  if (type === 'bus') return makeBus(color);
  if (type === 'moto') return makeMotorcycle(color, passenger);
  const spec = SHAPES[type];
  const group = new THREE.Group();
  const paintMat = new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.5,
    roughness: 0.35,
    clearcoat: 1,
  });
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#33475c',
    roughness: 0.08,
    metalness: 0.4,
  });
  const trim = material('#15171b', { roughness: 0.55 });
  const body = new THREE.Mesh(extrude(spec.body, WIDTH), paintMat);
  const cabin = new THREE.Mesh(extrude(spec.cabin, WIDTH - 0.24), glass);
  body.castShadow = cabin.castShadow = true;
  group.add(body, cabin);
  // Дээвэр (будагтай) — бүхээгийн дээд хоёр цэгийн хооронд
  const [front, back] = [spec.cabin[1][0], spec.cabin[2][0]];
  group.add(
    box([WIDTH - 0.3, 0.06, back - front + 0.1], paintMat, [0, spec.roof, (front + back) / 2]),
  );
  group.add(box([WIDTH - 0.05, 0.16, 0.2], trim, [0, 0.42, -2.25], false));
  group.add(box([WIDTH - 0.05, 0.16, 0.2], trim, [0, 0.42, 2.2], false));
  const head = material('#f4f7fa', { emissive: '#fff3c0', emissiveIntensity: 0.6 });
  const tail = material('#7a0d0d', { emissive: '#ff2020', emissiveIntensity: 0.4 });
  const blinkLeft = material('#7a4b00', { emissive: '#ffa000', emissiveIntensity: 0 });
  const blinkRight = blinkLeft.clone();
  for (const sx of [-1, 1]) {
    const lift = spec.wheel - 0.35;
    group.add(box([0.44, 0.13, 0.1], head, [sx * 0.6, 0.74 + lift, -2.3], false));
    group.add(box([0.46, 0.14, 0.1], tail, [sx * 0.6, 0.82 + lift, 2.27], false));
    const blink = sx < 0 ? blinkLeft : blinkRight;
    group.add(box([0.16, 0.09, 0.1], blink, [sx * 0.86, 0.6 + lift, -2.3], false));
    group.add(box([0.14, 0.09, 0.08], blink, [sx * 0.86, 0.82 + lift, 2.29], false));
    group.add(box([0.2, 0.12, 0.1], paintMat, [sx * (WIDTH / 2 + 0.08), 1.0 + lift, -0.9]));
  }
  const tire = material('#191a1c', { roughness: 0.92 });
  const rim = material('#b9bec5', { metalness: 0.8, roughness: 0.3 });
  const wheels: THREE.Object3D[] = [];
  for (const [x, z] of [
    [-0.8, -1.36],
    [0.8, -1.36],
    [-0.8, 1.36],
    [0.8, 1.36],
  ]) {
    const wheel = new THREE.Group();
    const r = spec.wheel;
    const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.24, 20).rotateZ(Math.PI / 2), tire);
    t.castShadow = true;
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.6, r * 0.6, 0.26, 10).rotateZ(Math.PI / 2),
      rim,
    );
    wheel.add(t, hub, box([0.27, 0.05, r * 1.1], rim, [0, 0, 0], false));
    wheel.position.set(x, r, z);
    group.add(wheel);
    wheels.push(wheel);
  }
  return { group, wheels, blinkLeft, blinkRight, wheelRadius: spec.wheel, roofHeight: spec.roof };
}
