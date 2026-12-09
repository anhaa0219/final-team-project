import * as THREE from 'three';
import { box, material } from '@/app/tests/play/_lib/box';
import { addBuildings } from '@/app/tests/play/_lib/buildings';
import { noiseTexture, pavingTexture } from '@/app/tests/play/_lib/textures';

const ROAD = 6; // замын хагас өргөн (хоёр эгнээ, тус бүр 6 м)
const SIZE = 220;
const SIDEWALK = 1.6;
const CURB_H = 0.16;

let asphaltMaterial: THREE.MeshStandardMaterial | null = null;

// Текстур нь canvas ашигладаг тул зөвхөн хөтөч дээр, анх хэрэгтэй үед нь үүсгэнэ
export function getAsphalt() {
  asphaltMaterial ??= material('#ffffff', { map: noiseTexture('#454b54', 0.18, [2, 36]) });
  return asphaltMaterial;
}

// Хоёр зам огтлолцсон уулзвартай хот: зам, явган зам, тэмдэглэгээ, байшин, мод
export function buildWorld() {
  const world = new THREE.Group();
  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(SIZE, SIZE),
    material('#ffffff', { map: noiseTexture('#6fae58', 0.25, [40, 40]) }),
  );
  grass.rotation.x = -Math.PI / 2;
  grass.receiveShadow = true;
  world.add(grass);
  const asphalt = getAsphalt();
  world.add(box([ROAD * 2, 0.04, SIZE], asphalt, [0, 0.02, 0], false));
  const asphaltEW = asphalt.clone();
  asphaltEW.map = noiseTexture('#454b54', 0.18, [36, 2]);
  world.add(box([SIZE, 0.04, ROAD * 2], asphaltEW, [0, 0.021, 0], false));
  addSidewalks(world);
  addMarkings(world);
  addBuildings(world);
  return world;
}

function addSidewalks(world: THREE.Group) {
  const curb = material('#c9ced6');
  const len = SIZE / 2 - ROAD;
  const slab = (w: number, d: number, x: number, z: number) => {
    const top = material('#ffffff', { map: pavingTexture([w / 2, d / 2]) });
    world.add(box([w, CURB_H, d], [curb, curb, top, curb, curb, curb], [x, CURB_H / 2, z], false));
  };
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      slab(SIDEWALK, len, sx * (ROAD + SIDEWALK / 2), sz * (ROAD + len / 2));
      slab(len, SIDEWALK, sx * (ROAD + len / 2), sz * (ROAD + SIDEWALK / 2));
      slab(SIDEWALK, SIDEWALK, sx * (ROAD + SIDEWALK / 2), sz * (ROAD + SIDEWALK / 2));
    }
  }
}

// Төв шугам (уулзварын ойролцоо тасралтгүй), зебра, зогсох шугам
function addMarkings(world: THREE.Group) {
  const paint = material('#f4f4f4', { roughness: 0.6 });
  const line = (w: number, d: number, x: number, z: number) =>
    world.add(box([w, 0.01, d], paint, [x, 0.045, z], false));
  for (const s of [-1, 1]) {
    for (let d = ROAD + 6.6; d < SIZE / 2; d += 3) {
      line(0.15, 1.6, 0, s * (d + 0.8));
      line(1.6, 0.15, s * (d + 0.8), 0);
    }
    line(0.15, 3.2, 0, s * (ROAD + 1.8));
    line(3.2, 0.15, s * (ROAD + 1.8), 0);
    for (let i = 0; i < 10; i++) {
      const offset = -ROAD + 0.7 + i * 1.16;
      line(0.6, 2.2, offset, s * (ROAD + 1.7));
      line(2.2, 0.6, s * (ROAD + 1.7), offset);
    }
  }
  const stop = ROAD + 4;
  line(ROAD - 0.3, 0.4, ROAD / 2, stop);
  line(ROAD - 0.3, 0.4, -ROAD / 2, -stop);
  line(0.4, ROAD - 0.3, stop, -ROAD / 2);
  line(0.4, ROAD - 0.3, -stop, ROAD / 2);
}
