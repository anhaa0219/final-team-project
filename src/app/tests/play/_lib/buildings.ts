import * as THREE from 'three';
import { box, material } from '@/app/tests/play/_lib/box';
import { facadeTexture } from '@/app/tests/play/_lib/textures';

const ROAD = 6;
const WALLS = ['#e8e4dc', '#d9dfe6', '#efe0c8', '#e9c9a4', '#c8d6e8', '#d9b8b0'];

let seed = 11;
const random = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;

// Дөрвөн булан бүрт: замын дагуу байшингийн эгнээ, мод, гудамжны гэрэл
export function addBuildings(world: THREE.Group) {
  seed = 11;
  const facades = WALLS.map((wall) => facadeTexture(wall));
  const roof = material('#55585e');
  const leaves = material('#4f8c3a');
  const trunk = material('#5b4231');
  const pole = material('#59606b', { metalness: 0.5, roughness: 0.4 });
  const building = (x: number, z: number, w: number, d: number, floors: number) => {
    const h = floors * 3;
    const face = facades[Math.floor(random() * facades.length)].clone();
    face.repeat.set(Math.max(1, Math.round(w / 6)), floors / 2);
    const wall = material('#ffffff', { map: face });
    world.add(box([w, h, d], [wall, wall, roof, roof, wall, wall], [x, h / 2, z]));
  };
  const tree = (x: number, z: number, scale: number) => {
    world.add(box([0.25, 2.4 * scale, 0.25], trunk, [x, 1.2 * scale, z]));
    for (let i = 0; i < 3; i++) {
      const crown = new THREE.Mesh(
        new THREE.IcosahedronGeometry((1 - i * 0.18) * scale, 1),
        leaves,
      );
      crown.position.set(
        x + (random() - 0.5) * 0.5,
        (2.6 + i * 0.7) * scale,
        z + (random() - 0.5) * 0.5,
      );
      crown.castShadow = true;
      world.add(crown);
    }
  };
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      for (let d = ROAD + 5; d < 95; d += 10 + random() * 3) {
        const w = 6 + random() * 3;
        const depth = 6 + random() * 3;
        const floors = 1 + Math.floor(random() * (d < 30 ? 3 : 6));
        building(sx * (d + w / 2), sz * (ROAD + 4.5 + depth / 2), w, depth, floors);
        building(sz * (ROAD + 4.5 + depth / 2), sx * (d + w / 2), depth, w, floors);
        tree(sx * (d + w + 1), sz * (ROAD + 2.7), 0.9 + random() * 0.3);
        tree(sz * (ROAD + 2.7), sx * (d + w + 1), 0.9 + random() * 0.3);
      }
      for (const d of [20, 44, 68, 92]) {
        lamp(world, pole, sx * (ROAD + 0.9), sz * d, sx > 0 ? Math.PI / 2 : -Math.PI / 2);
      }
    }
  }
}

function lamp(world: THREE.Group, pole: THREE.Material, x: number, z: number, rotY: number) {
  const group = new THREE.Group();
  group.add(box([0.14, 6.5, 0.14], pole, [0, 3.25, 0]));
  group.add(box([0.1, 0.1, 1.6], pole, [0, 6.4, -0.8]));
  group.add(box([0.36, 0.14, 0.7], material('#fffbe0', { emissive: '#ffe7a8' }), [0, 6.35, -1.5]));
  group.position.set(x, 0, z);
  group.rotation.y = rotY;
  world.add(group);
}
