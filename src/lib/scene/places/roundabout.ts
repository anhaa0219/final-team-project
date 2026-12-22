import * as THREE from 'three';
import { box, material } from '@/lib/scene/box';
import { seededRandom, treePlanter } from '@/lib/scene/trees';
import { paintLine, ROAD, SIDEWALK } from '@/lib/scene/street';
import { noiseTexture, pavingTexture } from '@/lib/scene/textures';

export const RING = 13; // тойргийн гадна радиус
export const ISLAND = 5; // дундах арлын радиус
const NEAR = 16;
const WALK_H = 0.16;

/** A ring road round a green island in place of the crossroads; the four arms stay where they were. */
export function makeRoundabout() {
  const group = new THREE.Group();
  const asphalt = material('#ffffff', { map: noiseTexture('#454b54', 0.18, [4, 4]) });
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(RING, RING, 0.04, 64), asphalt);
  ring.position.y = 0.03;
  ring.receiveShadow = true;
  group.add(ring, ...makeIsland());
  for (const quarter of [0, 1, 2, 3]) {
    const corner = makeCorner();
    const arm = makeArmPaint();
    corner.rotation.y = arm.rotation.y = (quarter * Math.PI) / 2;
    group.add(corner, arm);
  }
  return group;
}

function makeIsland() {
  const curb = new THREE.Mesh(
    new THREE.CylinderGeometry(ISLAND, ISLAND, 0.2, 48),
    material('#c9ced6'),
  );
  const lawn = new THREE.Mesh(
    new THREE.CylinderGeometry(ISLAND - 0.3, ISLAND - 0.3, 0.24, 48),
    material('#ffffff', { map: noiseTexture('#5f9f4a', 0.25, [3, 3]) }),
  );
  curb.position.y = 0.1;
  lawn.position.y = 0.12;
  curb.receiveShadow = lawn.receiveShadow = true;
  const trees = new THREE.Group();
  const plant = treePlanter(trees, seededRandom(5));
  for (const [x, z] of [
    [0, 0.6],
    [-1.6, -1],
    [1.7, -0.8],
  ]) {
    plant(x, z, 0.7);
  }
  return [curb, lawn, trees];
}

// Хоёр салааны хоорондох муруй явган зам (баруун урд булан; бусад нь үүнийг эргүүлсэн нь)
function makeCorner() {
  const outer = ROAD + SIDEWALK;
  const back = RING + SIDEWALK;
  const at = (radius: number, offset: number) => Math.sqrt(radius * radius - offset * offset);
  const shape = new THREE.Shape();
  shape.moveTo(ROAD, NEAR);
  shape.lineTo(outer, NEAR);
  shape.lineTo(outer, at(back, outer));
  shape.absarc(0, 0, back, Math.atan2(at(back, outer), outer), Math.asin(outer / back), true);
  shape.lineTo(NEAR, outer);
  shape.lineTo(NEAR, ROAD);
  shape.lineTo(at(RING, ROAD), ROAD);
  shape.absarc(0, 0, RING, Math.asin(ROAD / RING), Math.atan2(at(RING, ROAD), ROAD), false);
  shape.closePath();
  const paving = material('#ffffff', { map: pavingTexture([0.5, 0.5]) });
  const mesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: WALK_H, bevelEnabled: false, curveSegments: 16 }),
    [paving, material('#c9ced6')],
  );
  mesh.rotation.x = Math.PI / 2; // дүрсийн y → z
  mesh.position.y = WALK_H;
  mesh.receiveShadow = true;
  const corner = new THREE.Group();
  corner.add(mesh);
  return corner;
}

// Өмнөд салаа: «Зам тавьж өг» шүдэн шугам ба төвийн чиглүүлэгч арал
function makeArmPaint() {
  const arm = new THREE.Group();
  for (let x = 0.8; x < ROAD - 0.2; x += 0.9) arm.add(paintLine(0.55, 0.4, x, RING + 0.5));
  arm.add(box([0.9, 0.16, 2.2], material('#c9ced6'), [0, 0.08, RING + 1.6]));
  return arm;
}
