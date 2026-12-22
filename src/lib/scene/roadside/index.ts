import * as THREE from 'three';
import { makeBusStop } from '@/lib/scene/roadside/busStop';
import { makeFuelStation } from '@/lib/scene/roadside/fuelStation';
import { makeSchool, makeShop, makeYard } from '@/lib/scene/roadside/houses';
import { ROAD } from '@/lib/scene/street';
import type { LotType, PropDef } from '@/lib/questions/types';

export type RoadsideType = LotType | 'busStop';

// Талбайн замын дагуух урт, замаас цааш гүн (метр)
export const LOT_SIZE: Record<LotType, { along: number; deep: number }> = {
  fuel: { along: 26, deep: 22 },
  shop: { along: 20, deep: 20 },
  school: { along: 28, deep: 22 },
  yard: { along: 11, deep: 24 },
};

// Загвар бүр замын баруун талд зориулж, хашлагын ирмэг (x = 0)-ээс +x тийш зурагдсан
const BUILDERS: Record<RoadsideType, () => THREE.Group> = {
  fuel: makeFuelStation,
  shop: makeShop,
  school: makeSchool,
  yard: makeYard,
  busStop: makeBusStop,
};

/** A building or stop beside the street: right of it when x > 0, left of it when x < 0. */
export function makeRoadside(type: RoadsideType, x: number, z: number) {
  const group = BUILDERS[type]();
  const side = x < 0 ? -1 : 1;
  group.position.set(side * ROAD, 0, z);
  if (side < 0) group.rotation.y = Math.PI;
  return group;
}

/** The ground a prop takes up, where the town must make room; null for small props. */
export function lotOf({ type, x, z }: PropDef): THREE.Box3 | null {
  if (!(type in LOT_SIZE)) return null;
  const { along, deep } = LOT_SIZE[type as LotType];
  const [x0, x1] = x < 0 ? [-ROAD - deep, -ROAD - 0.5] : [ROAD + 0.5, ROAD + deep];
  return new THREE.Box3(
    new THREE.Vector3(x0, 0, z - along / 2),
    new THREE.Vector3(x1, 30, z + along / 2),
  );
}
