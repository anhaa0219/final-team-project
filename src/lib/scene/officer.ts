import * as THREE from 'three';
import { box, material } from '@/lib/scene/box';
import type { CarView } from '@/lib/scene/carModel';
import { makePerson } from '@/lib/scene/person';
import { FACE_ANGLE } from '@/lib/scene/signs';
import type { Beacon, OfficerDef, OfficerPose } from '@/lib/questions/types';

type Turn = [number, number, number];
// [баруун гар, зүүн гар]-ын мөрний эргэлт
export const OFFICER_POSES: Record<OfficerPose, [Turn, Turn]> = {
  forward: [
    [1.45, 0, -0.45],
    [0.05, 0, -0.06],
  ],
  sides: [
    [0, 0, 1.5],
    [0, 0, -1.5],
  ],
  up: [
    [0, 0, 2.95],
    [0.05, 0, -0.06],
  ],
  down: [
    [0.05, 0, 0.06],
    [0.05, 0, -0.06],
  ],
  point: [
    [2.05, 0, -0.3],
    [0.05, 0, -0.06],
  ],
};

// Замын цагдаа: тусгал хантааз, цагаан малгай, судалтай саваа; face — цээжээрээ харсан тал
export function makeOfficer(def: OfficerDef) {
  return makeOfficerFigure(def).group;
}

// Цагдаагийн дүрс ба гар (симуляцид гарыг хөдөлгөхөд хэрэгтэй)
export function makeOfficerFigure({ x, z, face = 'south', pose = 'forward' }: OfficerDef) {
  const person = makePerson({ shirt: '#c9e83c', pants: '#1c2333', hair: '#1b1410' });
  const [left, right] = person.arms;
  const [rightTurn, leftTurn] = OFFICER_POSES[pose];
  right.root.rotation.set(...rightTurn);
  right.joint.rotation.x = pose === 'sides' ? 0 : 0.1;
  left.root.rotation.set(...leftTurn);
  left.joint.rotation.x = pose === 'sides' ? 0 : 0.15;
  const baton = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const stripe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.1, 8),
      material(i % 2 ? '#d61f1f' : '#ffffff', { emissive: i % 2 ? '#400000' : '#333333' }),
    );
    stripe.position.y = -0.05 - i * 0.1;
    baton.add(stripe);
  }
  baton.position.y = -0.27;
  right.joint.add(baton);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.09, 16), material('#f2f2f2'));
  cap.position.y = 0.1;
  person.head.add(cap);
  person.group.position.set(x, 0, z);
  person.group.rotation.y = FACE_ANGLE[face] + Math.PI; // хүн анхнаасаа хойд зүг рүү харсан
  return person;
}

const BEACON_COLORS: Record<Beacon, [string, string]> = {
  police: ['#ff2020', '#2a6bff'],
  blue: ['#2a6bff', '#2a6bff'],
  yellow: ['#ffa000', '#ffa000'],
  green: ['#20e060', '#20e060'],
};

// Тусгай гэрлэн дохио: хоёр гэрэл ээлжлэн анивчина (цагдаа — улаан/цэнхэр, шар, ногоон)
export function addSirenLights(car: CarView, beacon: Beacon = 'police') {
  const [left, right] = BEACON_COLORS[beacon];
  const red = material('#222222', { emissive: left, emissiveIntensity: 0 });
  const blue = material('#222222', { emissive: right, emissiveIntensity: 0 });
  const bar = new THREE.Group();
  bar.add(box([1.2, 0.06, 0.3], material('#222222'), [0, 0, 0], false));
  bar.add(box([0.5, 0.13, 0.26], red, [-0.3, 0.09, 0], false));
  bar.add(box([0.5, 0.13, 0.26], blue, [0.3, 0.09, 0], false));
  bar.position.set(0, car.roofHeight + 0.06, 0.4);
  car.group.add(bar);
  const redGlow = new THREE.PointLight(left, 0, 14);
  const blueGlow = new THREE.PointLight(right, 0, 14);
  redGlow.position.set(-0.6, car.roofHeight + 0.5, 0.4);
  blueGlow.position.set(0.6, car.roofHeight + 0.5, 0.4);
  car.group.add(redGlow, blueGlow);
  return (seconds: number) => {
    const redOn = Math.floor(seconds * 6) % 2 === 0;
    red.emissiveIntensity = redOn ? 4 : 0.2;
    blue.emissiveIntensity = redOn ? 0.2 : 4;
    redGlow.intensity = redOn ? 25 : 0;
    blueGlow.intensity = redOn ? 0 : 25;
  };
}

// Хүүхдийн тэрэг (явган хүний урд)
export function makeStroller() {
  const group = new THREE.Group();
  const fabric = material('#3b7dd8');
  const dark = material('#1b1d22');
  group.add(box([0.45, 0.32, 0.6], fabric, [0, 0.55, 0]));
  group.add(box([0.45, 0.3, 0.25], fabric, [0, 0.8, 0.18]));
  group.add(box([0.44, 0.04, 0.04], dark, [0, 1.0, 0.42]));
  for (const [wx, wz] of [
    [-0.2, -0.22],
    [0.2, -0.22],
    [-0.2, 0.25],
    [0.2, 0.25],
  ]) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 6, 14), dark);
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(wx, 0.12, wz);
    group.add(wheel);
  }
  return group;
}
