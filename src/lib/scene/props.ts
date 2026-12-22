import * as THREE from 'three';
import { box, material } from '@/lib/scene/box';
import { makeRoadside, type RoadsideType } from '@/lib/scene/roadside';
import { canvasTexture, noiseTexture } from '@/lib/scene/textures';
import type { PropDef } from '@/lib/questions/types';

const CURB_H = 0.18;

// Зорчих хэсгийг тусгаарлах зурвас: хашлагатай ногоон зурвас, дээр нь бут
export function makeMedian(x: number, width: number, z0: number, z1: number) {
  const group = new THREE.Group();
  const length = z1 - z0;
  const curb = material('#c9ced6');
  const grass = material('#ffffff', { map: noiseTexture('#5f9f4a', 0.25, [1, length / 4]) });
  group.add(
    box(
      [width, CURB_H, length],
      [curb, curb, grass, curb, curb, curb],
      [x, CURB_H / 2, z0 + length / 2],
    ),
  );
  const leaves = material('#3f7f35');
  for (let z = z0 + 4; z < z1 - 2; z += 8) {
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), leaves);
    bush.position.set(x, CURB_H + 0.3, z);
    bush.scale.y = 0.75;
    bush.castShadow = true;
    group.add(bush);
  }
  return group;
}

// Замын засварын конус: улбар шар, цагаан судалтай
function makeCone() {
  const group = new THREE.Group();
  const orange = material('#ff6a13', { roughness: 0.5 });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 14), orange);
  cone.position.y = 0.38;
  cone.castShadow = true;
  const stripe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.15, 0.12, 14),
    material('#ffffff', { emissive: '#555555' }),
  );
  stripe.position.y = 0.42;
  group.add(box([0.5, 0.04, 0.5], orange, [0, 0.02, 0]), cone, stripe);
  return group;
}

// Осолын зогсолтын тэмдэг: улаан гурвалжин, тулгууртай
export function makeWarningTriangle() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.3, 0);
  shape.lineTo(0.3, 0);
  shape.lineTo(0, 0.52);
  shape.closePath();
  const hole = new THREE.Path();
  hole.moveTo(-0.18, 0.07);
  hole.lineTo(0.18, 0.07);
  hole.lineTo(0, 0.38);
  hole.closePath();
  shape.holes.push(hole);
  const red = material('#e01b1b', { emissive: '#6a0000' });
  const frame = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false }),
    red,
  );
  frame.position.y = 0.06;
  frame.rotation.x = -0.25;
  frame.castShadow = true;
  const group = new THREE.Group();
  group.add(frame, box([0.5, 0.03, 0.3], material('#333333'), [0, 0.02, -0.05]));
  return group;
}

// Замын ажлын хашлага: улаан, цагаан ташуу судалтай хоёр хавтан
function makeBarrier() {
  const stripes = canvasTexture(
    64,
    (ctx, size) => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#d7263d';
      ctx.fillRect(0, 0, size / 2, size);
    },
    [4, 1],
  );
  const board = material('#ffffff', { map: stripes });
  const post = material('#59606b');
  const group = new THREE.Group();
  for (const y of [0.55, 0.95]) group.add(box([2.2, 0.24, 0.05], board, [0, y, 0]));
  for (const x of [-0.9, 0.9]) {
    group.add(box([0.07, 1.1, 0.07], post, [x, 0.55, -0.06]));
    group.add(box([0.1, 0.06, 0.7], post, [x, 0.03, 0]));
  }
  return group;
}

// Замын голд байх аюулгүйн жижиг арал
function makeIsland() {
  const curb = material('#c9ced6');
  const group = new THREE.Group();
  group.add(box([1.1, CURB_H, 5], curb, [0, CURB_H / 2, 0]));
  return group;
}

const SMALL_PROPS = {
  cone: makeCone,
  warning: makeWarningTriangle,
  barrier: makeBarrier,
  island: makeIsland,
};

export function makeProp({ type, x, z }: PropDef) {
  if (!(type in SMALL_PROPS)) return makeRoadside(type as RoadsideType, x, z);
  const group = SMALL_PROPS[type as keyof typeof SMALL_PROPS]();
  group.position.set(x, 0, z);
  return group;
}
