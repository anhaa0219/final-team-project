import * as THREE from 'three';
import { material } from '@/lib/scene/box';
import { addBuildings } from '@/lib/scene/buildings';
import {
  addFootways,
  paintLine,
  ROAD,
  roadSlab,
  SIDEWALK,
  STREET_END,
  walkSlab,
} from '@/lib/scene/street';
import { noiseTexture } from '@/lib/scene/textures';

const NEAR = 16; // уулзварын орчим: газар бүр энэ хэсгийг өөрөөр зурж болно

let asphaltMaterial: THREE.MeshStandardMaterial | null = null;
let dirtMaterial: THREE.MeshStandardMaterial | null = null;

// Текстур нь canvas ашигладаг тул зөвхөн хөтөч дээр, анх хэрэгтэй үед нь үүсгэнэ
export function getAsphalt() {
  asphaltMaterial ??= material('#ffffff', { map: noiseTexture('#454b54', 0.18, [2, 36]) });
  return asphaltMaterial;
}

export function getDirt() {
  dirtMaterial ??= material('#ffffff', { map: noiseTexture('#a48a66', 0.3, [2, 36]) });
  return dirtMaterial;
}

/**
 * The town in layers, so that a place (a bridge, a roundabout …) can hide what it replaces.
 * `near…` is the part within 16 m of the crossroads; `cross` is the whole east–west street.
 */
export type WorldLayer =
  | 'grass'
  | 'nearRoad'
  | 'nearWalks'
  | 'farRoad'
  | 'farWalks'
  | 'cross'
  | 'crossNearWalks'
  | 'junction'
  | 'city';

export type World = { root: THREE.Group; layers: Record<WorldLayer, THREE.Group> };

// Хоёр зам огтлолцсон уулзвартай хот: зам, явган зам, тэмдэглэгээ, байшин, мод
export function buildWorld(): World {
  const layers: World['layers'] = {
    grass: new THREE.Group(),
    nearRoad: new THREE.Group(),
    nearWalks: new THREE.Group(),
    farRoad: new THREE.Group(),
    farWalks: new THREE.Group(),
    cross: new THREE.Group(),
    crossNearWalks: new THREE.Group(),
    junction: new THREE.Group(),
    city: new THREE.Group(),
  };
  const root = new THREE.Group();
  root.add(...Object.values(layers));
  layers.grass.add(makeGrass(-STREET_END, STREET_END));
  layers.nearRoad.add(roadSlab(-ROAD, ROAD, -NEAR, NEAR));
  layers.cross.add(roadSlab(-STREET_END, STREET_END, -ROAD, ROAD, 0.041));
  for (const side of [-1, 1]) {
    const [near, far] = side > 0 ? [NEAR, STREET_END] : [-STREET_END, -NEAR];
    layers.farRoad.add(roadSlab(-ROAD, ROAD, near, far));
    addFootways(layers.farWalks, near, far);
    addFootways(layers.nearWalks, side > 0 ? ROAD : -NEAR, side > 0 ? NEAR : -ROAD);
  }
  addCrossWalks(layers);
  addDashes(layers);
  addJunctionPaint(layers.junction);
  addBuildings(layers.city, layers.cross);
  return { root, layers };
}

/** Grass across the whole width of the world, from z0 to z1. */
export function makeGrass(z0: number, z1: number) {
  const depth = z1 - z0;
  const map = noiseTexture('#6fae58', 0.25, [40, (40 * depth) / (2 * STREET_END)]);
  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(2 * STREET_END, depth),
    material('#ffffff', { map }),
  );
  grass.rotation.x = -Math.PI / 2;
  grass.position.z = (z0 + z1) / 2;
  grass.receiveShadow = true;
  return grass;
}

// Зүүн-баруун замын явган зам: уулзварын ойр, хол хэсэг
function addCrossWalks(layers: World['layers']) {
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const [z0, z1] = sz > 0 ? [ROAD, ROAD + SIDEWALK] : [-ROAD - SIDEWALK, -ROAD];
      const strip = (from: number, to: number) =>
        walkSlab(Math.min(sx * from, sx * to), Math.max(sx * from, sx * to), z0, z1);
      layers.crossNearWalks.add(strip(ROAD + SIDEWALK, NEAR));
      layers.cross.add(strip(NEAR, STREET_END));
    }
  }
}

function addDashes(layers: World['layers']) {
  for (const s of [-1, 1]) {
    for (let d = ROAD + 6.6; d < STREET_END; d += 3) {
      layers.farRoad.add(paintLine(0.15, 1.6, 0, s * (d + 0.8)));
      layers.cross.add(paintLine(1.6, 0.15, s * (d + 0.8), 0));
    }
  }
}

// Төв шугам (уулзварын ойролцоо тасралтгүй), зебра, зогсох шугам
function addJunctionPaint(junction: THREE.Group) {
  const line = (...at: Parameters<typeof paintLine>) => junction.add(paintLine(...at));
  for (const s of [-1, 1]) {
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
