import * as THREE from 'three';
import { box, material } from '@/lib/scene/box';
import { paintLine, ROAD, roadSlab, SIDEWALK, STREET_END, walkSlab } from '@/lib/scene/street';
import { canvasTexture, noiseTexture } from '@/lib/scene/textures';

export type RailwayDef = { barrier?: 'open' | 'closing' | 'closed'; lights?: 'off' | 'red' };

const BED = 2.4; // далангийн хагас өргөн
const GAUGE = 0.76; // төмрийн хагас зай
const BARRIER_Z = 4.4; // хаалтын шон: төмөр замын тэнхлэгээс
const EDGE = ROAD + SIDEWALK;

/** A railway crosses the street at z = 0, where the crossroads was. */
export function makeRailway({ barrier, lights }: RailwayDef) {
  const group = new THREE.Group();
  const ballast = material('#ffffff', { map: noiseTexture('#8d857c', 0.4, [40, 2]) });
  const steel = material('#9aa3ad', { metalness: 0.8, roughness: 0.3 });
  const sleeper = material('#5f5349');
  for (const side of [-1, 1]) {
    const length = STREET_END - EDGE;
    const middle = side * (EDGE + length / 2);
    group.add(box([length, 0.04, 2 * BED], ballast, [middle, 0.02, 0], false));
    for (let x = EDGE + 0.5; x < STREET_END; x += 1.2) {
      group.add(box([0.28, 0.04, 2.5], sleeper, [side * x, 0.045, 0], false));
    }
    group.add(box([2 * STREET_END, 0.08, 0.1], steel, [0, 0.05, side * GAUGE], false));
    const [near, far] = side > 0 ? [BED, ROAD] : [-ROAD, -BED];
    for (const s of [-1, 1]) {
      group.add(walkSlab(Math.min(s * ROAD, s * EDGE), Math.max(s * ROAD, s * EDGE), near, far));
    }
    for (const z of [5.2, 8.2, 11.2]) group.add(paintLine(0.15, 2.4, 0, side * z));
  }
  group.add(roadSlab(-EDGE, EDGE, -BED, BED, 0.045));
  const update = addGuards(group, { barrier, lights });
  return { group, update };
}

// Хаалт, гэрлэн дохио: зам руу ойртох хоёр талд, баруун гар талд
function addGuards(group: THREE.Group, { barrier, lights }: RailwayDef) {
  const lamps: THREE.MeshStandardMaterial[] = [];
  for (const turn of [0, Math.PI]) {
    const side = new THREE.Group();
    side.rotation.y = turn;
    if (barrier) side.add(makeBarrier(barrier));
    if (lights) side.add(makeSignal(lamps));
    group.add(side);
  }
  if (lights !== 'red') return undefined;
  return (seconds: number) => {
    const first = Math.floor(seconds / 0.5) % 2 === 0;
    lamps.forEach((lamp, i) => (lamp.emissiveIntensity = first === (i % 2 === 0) ? 3 : 0.05));
  };
}

const ARM_ANGLE = { open: -1.35, closing: -0.6, closed: 0 };

function makeBarrier(state: keyof typeof ARM_ANGLE) {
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
  const barrier = new THREE.Group();
  const arm = new THREE.Group();
  arm.add(box([6.2, 0.16, 0.1], material('#ffffff', { map: stripes }), [-3.1, 0, 0]));
  arm.add(box([0.7, 0.4, 0.3], material('#3a3f46'), [0.45, 0, 0]));
  arm.position.set(0, 1.05, 0);
  arm.rotation.z = ARM_ANGLE[state];
  barrier.add(box([0.4, 1.1, 0.4], material('#3a3f46'), [0, 0.55, 0.25]), arm);
  barrier.position.set(ROAD + 0.5, 0, BARRIER_Z);
  return barrier;
}

function makeSignal(lamps: THREE.MeshStandardMaterial[]) {
  const signal = new THREE.Group();
  const black = material('#16181c');
  signal.add(box([0.12, 2.9, 0.12], material('#59606b'), [0, 1.45, 0]));
  signal.add(box([1.15, 0.5, 0.12], black, [0, 2.6, 0.06]));
  for (const x of [-0.3, 0.3]) {
    const red = material('#5a0d0d', { emissive: '#ff1a1a', emissiveIntensity: 0.05 });
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), red);
    lamp.scale.z = 0.5;
    lamp.position.set(x, 2.6, 0.13);
    lamps.push(red);
    signal.add(lamp);
  }
  signal.position.set(ROAD + 1.3, 0, BARRIER_Z + 1);
  return signal;
}
