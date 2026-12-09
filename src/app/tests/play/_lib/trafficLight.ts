import * as THREE from 'three';
import { box, material } from '@/app/tests/play/_lib/box';
import { FACE_ANGLE } from '@/app/tests/play/_lib/signs';
import { canvasTexture } from '@/app/tests/play/_lib/textures';
import type { Face, LightColor } from '@/app/tests/_lib/types';

type Axis = 'ns' | 'ew';
type LightState = Record<Axis, LightColor> & { nsArrow?: 'left' | 'right' };
const COLORS: Record<LightColor, string> = { red: '#ff2a1a', yellow: '#ffb000', green: '#22ff66' };
const ORDER: LightColor[] = ['red', 'yellow', 'green'];
const R = 7;

// Уулзварын дөрвөн буланд гэрлэн дохио. ns — хойд-өмнөд, ew — зүүн-баруун урсгал
export function makeTrafficLights(state: LightState) {
  const group = new THREE.Group();
  const housing = material('#1c1f24', { roughness: 0.6 });
  const pole = material('#59606b', { metalness: 0.5, roughness: 0.4 });
  const bulb = new THREE.SphereGeometry(0.13, 14, 10);
  const posts: [number, number, Face, Axis, number][] = [
    [R, R, 'south', 'ns', 3.2],
    [-R, -R, 'north', 'ns', 3.2],
    [R, -R, 'east', 'ew', 3.2],
    [-R, R, 'west', 'ew', 3.2],
    [-R, -R, 'south', 'ns', 4.6],
    [R, R, 'north', 'ns', 4.6],
  ];
  for (const [x, z, face, axis, height] of posts) {
    const post = new THREE.Group();
    post.add(box([0.16, height + 0.6, 0.16], pole, [0, (height + 0.6) / 2, 0]));
    const head = new THREE.Group();
    head.add(box([0.42, 1.15, 0.28], housing));
    ORDER.forEach((color, i) => {
      const on = state[axis] === color;
      const lamp = new THREE.Mesh(
        bulb,
        new THREE.MeshStandardMaterial({
          color: on ? '#ffffff' : '#222222',
          emissive: COLORS[color],
          emissiveIntensity: on ? 2.6 : 0.04,
        }),
      );
      lamp.position.set(0, 0.36 - i * 0.36, 0.13);
      lamp.scale.z = 0.5;
      head.add(lamp);
    });
    if (axis === 'ns' && state.nsArrow) head.add(makeArrowLamp(state.nsArrow));
    head.position.set(0, height, 0.2);
    post.add(head);
    post.position.set(x, 0, z);
    post.rotation.y = FACE_ANGLE[face];
    group.add(post);
  }
  return group;
}

// Нэмэгдэл гэрэл дохио: хар дэвсгэр дээр асаалттай ногоон сум (үндсэн гэрлийн хажууд, доод түвшинд)
function makeArrowLamp(direction: 'left' | 'right') {
  const map = canvasTexture(64, (ctx) => {
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#3dff7a';
    ctx.beginPath();
    ctx.moveTo(8, 32);
    ctx.lineTo(30, 12);
    ctx.lineTo(30, 24);
    ctx.lineTo(56, 24);
    ctx.lineTo(56, 40);
    ctx.lineTo(30, 40);
    ctx.lineTo(30, 52);
    ctx.closePath();
    ctx.fill();
  });
  const lamp = new THREE.Group();
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.34),
    new THREE.MeshStandardMaterial({
      map,
      emissive: '#ffffff',
      emissiveMap: map,
      emissiveIntensity: 1.8,
    }),
  );
  face.position.z = 0.145;
  if (direction === 'right') face.rotation.z = Math.PI;
  lamp.add(box([0.4, 0.4, 0.28], material('#1c1f24', { roughness: 0.6 })), face);
  lamp.position.set(direction === 'left' ? -0.42 : 0.42, -0.36, 0);
  return lamp;
}
