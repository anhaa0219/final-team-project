import * as THREE from 'three';
import { box, material } from '@/lib/scene/box';
import { addCountryside } from '@/lib/scene/places/openRoad';
import { joinStreet, ROAD, SIDEWALK } from '@/lib/scene/street';
import { noiseTexture } from '@/lib/scene/textures';

const FROM = -50;
const TO = 22; // өмнөд талын амсар
const HALF = ROAD + SIDEWALK;
const HEIGHT = 5.6;
const LENGTH = TO - FROM;
const MIDDLE = (TO + FROM) / 2;

/** The street runs through a hill between z = -50 and z = 22. */
export function makeTunnel() {
  const group = new THREE.Group();
  joinStreet(group);
  addCountryside(group, { clear: 78 });
  group.add(makeHill(), makeLining(), makePortal(TO), makePortal(FROM));
  return group;
}

function opening(shape: THREE.Shape) {
  const hole = new THREE.Path();
  hole.moveTo(-HALF, 0);
  hole.lineTo(-HALF, HEIGHT);
  hole.lineTo(HALF, HEIGHT);
  hole.lineTo(HALF, 0);
  hole.closePath();
  shape.holes.push(hole);
  return shape;
}

function makeHill() {
  const shape = new THREE.Shape();
  shape.moveTo(-75, -0.5);
  shape.quadraticCurveTo(-45, 17, 0, 17);
  shape.quadraticCurveTo(45, 17, 75, -0.5);
  shape.closePath();
  const grass = material('#ffffff', { map: noiseTexture('#6fae58', 0.25, [0.12, 0.12]) });
  const hill = new THREE.Mesh(
    new THREE.ExtrudeGeometry(opening(shape), { depth: LENGTH - 1, bevelEnabled: false }),
    grass,
  );
  hill.position.z = FROM + 0.5;
  hill.castShadow = hill.receiveShadow = true;
  return hill;
}

// Дотор тал: хана, тааз, гэрэл
function makeLining() {
  const lining = new THREE.Group();
  const wall = material('#cfd3d8');
  const lamp = material('#fff6d8', { emissive: '#ffe9b0', emissiveIntensity: 2.2 });
  lining.add(box([2 * HALF, 0.2, LENGTH], wall, [0, HEIGHT - 0.1, MIDDLE]));
  for (const side of [-1, 1]) {
    lining.add(box([0.2, HEIGHT, LENGTH], wall, [side * (HALF - 0.1), HEIGHT / 2, MIDDLE]));
    for (let z = FROM + 3; z < TO; z += 6) {
      lining.add(box([0.3, 0.1, 2.4], lamp, [side * 3.2, HEIGHT - 0.25, z], false));
    }
  }
  for (const z of [10, -10, -32]) {
    const light = new THREE.PointLight('#ffe9b0', 60, 34);
    light.position.set(0, HEIGHT - 0.8, z);
    lining.add(light);
  }
  return lining;
}

function makePortal(z: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-15, 0);
  shape.lineTo(-13, 8.4);
  shape.lineTo(13, 8.4);
  shape.lineTo(15, 0);
  shape.closePath();
  const portal = new THREE.Mesh(
    new THREE.ExtrudeGeometry(opening(shape), { depth: 1, bevelEnabled: false }),
    material('#9aa1a9'),
  );
  portal.position.z = z - 0.5;
  portal.castShadow = portal.receiveShadow = true;
  return portal;
}
