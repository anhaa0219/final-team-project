import * as THREE from 'three';
import { box, material } from '@/lib/scene/box';
import { joinStreet, paintLine, ROAD, roadSlab, SIDEWALK } from '@/lib/scene/street';
import { canvasTexture, noiseTexture } from '@/lib/scene/textures';
import { makeGrass } from '@/lib/scene/world';

export const BANK = 10; // голын хагас өргөн
const END = 110;
const WATER = -3;
const NARROW = 2.4; // нарийн гүүр: хоёр машин зөрөх боломжгүй

/** The street crosses a river on a bridge. `narrow` leaves room for one vehicle only. */
export function makeBridge({ narrow = false }: { narrow?: boolean }) {
  const group = new THREE.Group();
  const concrete = material('#aeb4bb');
  const half = narrow ? NARROW : ROAD;
  const edge = narrow ? NARROW + 0.4 : ROAD + SIDEWALK + 0.2;
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(2 * END, 2 * BANK),
    material('#3f7fa6', { map: noiseTexture('#9ccbe0', 0.12, [20, 2]), roughness: 0.2 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = WATER;
  group.add(water, makeGrass(-END, -BANK), makeGrass(BANK, END));
  for (const side of [-1, 1]) {
    group.add(box([2 * END, 3.2, 0.4], concrete, [0, WATER / 2 - 0.1, side * (BANK + 0.18)]));
    group.add(box([2 * edge, 3, 1], concrete, [0, WATER / 2 - 0.6, side * 4]));
    group.add(makeRailing(side * edge));
    if (narrow) group.add(makeTaper(side, half));
  }
  group.add(box([2 * edge + 0.5, 0.7, 2 * BANK + 0.6], concrete, [0, -0.36, 0]));
  if (narrow) group.add(roadSlab(-half, half, -BANK - 0.3, BANK + 0.3));
  else joinStreet(group);
  return group;
}

// Хашилт: тулгуур, хоёр хөндлөвч, төгсгөлд нь хар-цагаан босоо тэмдэглэл
function makeRailing(x: number) {
  const rail = new THREE.Group();
  const steel = material('#8b949e', { metalness: 0.6, roughness: 0.4 });
  for (let z = -BANK; z <= BANK; z += 2) rail.add(box([0.1, 1.1, 0.1], steel, [x, 0.55, z]));
  for (const y of [0.6, 1.1]) rail.add(box([0.08, 0.1, 2 * BANK], steel, [x, y, 0]));
  const stripes = canvasTexture(64, (ctx, size) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#111111';
    for (let y = 0; y < size; y += size / 2) ctx.fillRect(0, y, size, size / 4);
  });
  const post = material('#ffffff', { map: stripes });
  for (const end of [-1, 1]) rail.add(box([0.35, 1.4, 0.35], post, [x, 0.7, end * (BANK + 0.5)]));
  return rail;
}

// Зам гүүр рүү нарийсах хэсэг
function makeTaper(side: number, half: number) {
  const shape = new THREE.Shape();
  shape.moveTo(-ROAD, side * 16.1);
  shape.lineTo(ROAD, side * 16.1);
  shape.lineTo(half, side * BANK);
  shape.lineTo(-half, side * BANK);
  shape.closePath();
  const taper = new THREE.Group();
  const asphalt = material('#ffffff', {
    map: noiseTexture('#454b54', 0.18, [0.17, 0.17]),
    side: THREE.DoubleSide,
  });
  const slab = new THREE.Mesh(new THREE.ShapeGeometry(shape), asphalt);
  slab.rotation.x = Math.PI / 2;
  slab.position.y = 0.039;
  slab.receiveShadow = true;
  taper.add(slab, paintLine(0.15, 1.6, 0, side * 14.6));
  return taper;
}
