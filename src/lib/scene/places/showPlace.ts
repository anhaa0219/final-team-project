import * as THREE from 'three';
import { makeBridge } from '@/lib/scene/places/bridge';
import { addCountryside, makeCountryRoad, makeMotorway } from '@/lib/scene/places/openRoad';
import { makeOverpass } from '@/lib/scene/places/overpass';
import { makeRailway } from '@/lib/scene/places/railway';
import { makeRoundabout } from '@/lib/scene/places/roundabout';
import { makeTunnel } from '@/lib/scene/places/tunnel';
import { lotOf } from '@/lib/scene/roadside';
import { joinStreet } from '@/lib/scene/street';
import type { World, WorldLayer } from '@/lib/scene/world';
import type { PlaceDef, Scene } from '@/lib/questions/types';

type PlaceView = { group: THREE.Group; update?: (seconds: number) => void };

const CROSSROADS: WorldLayer[] = ['cross', 'crossNearWalks', 'junction'];
const OPEN_COUNTRY: WorldLayer[] = [...CROSSROADS, 'city', 'nearWalks', 'farWalks'];

// Газар бүр хотын аль давхаргыг орлох вэ
function hiddenLayers(place: PlaceDef): WorldLayer[] {
  if (place.type === 'roundabout') return ['nearWalks', 'crossNearWalks', 'junction'];
  if (place.type === 'country' || place.type === 'motorway') return OPEN_COUNTRY;
  if (place.type === 'tunnel') return [...CROSSROADS, 'city'];
  if (place.type !== 'bridge') return CROSSROADS;
  const deck: WorldLayer[] = place.narrow ? ['nearRoad', 'nearWalks'] : [];
  return [...CROSSROADS, ...deck, 'grass'];
}

function buildPlace(place: PlaceDef): PlaceView {
  if (place.type === 'railway') return makeRailway(place);
  if (place.type === 'bridge') return { group: makeBridge(place) };
  if (place.type === 'roundabout') return { group: makeRoundabout() };
  if (place.type === 'overpass') return { group: makeOverpass() };
  if (place.type === 'tunnel') return { group: makeTunnel() };
  if (place.type === 'motorway') return { group: makeMotorway(place) };
  if (place.type === 'country') return { group: makeCountryRoad() };
  const group = new THREE.Group();
  joinStreet(group, { footways: place.type === 'street' });
  if (place.type === 'townEdge') addCountryside(group, { side: place.entering ? 1 : -1 });
  return { group };
}

/** True when a house or tree of the town stands where a filling station, shop … has its lot. */
function isOnLot(item: THREE.Object3D, lots: THREE.Box3[]) {
  if (lots.length === 0) return false;
  const box = new THREE.Box3().setFromObject(item);
  return lots.some((lot) => lot.intersectsBox(box));
}

/** Takes the houses and footways away on the side of z = 0 that lies outside the town. */
function showTownEdge({ layers }: World, place?: PlaceDef) {
  const outside = place?.type === 'townEdge' ? (place.entering ? 1 : -1) : 0;
  for (const layer of [layers.city, layers.nearWalks, layers.farWalks]) {
    for (const item of layer.children) {
      const isOutside = item.position.z * outside > 0;
      item.visible = !isOutside && (layer !== layers.city || item.visible);
    }
  }
}

/** Turns the shared town into the place of one question, and back again for the next one. */
export function createPlaceSwitch(world: World) {
  const built = new Map<string, PlaceView>();
  let current: PlaceView | undefined;
  const show = ({ place, props = [] }: Pick<Scene, 'place' | 'props'>) => {
    if (current) world.root.remove(current.group);
    current = undefined;
    const hidden = place ? hiddenLayers(place) : [];
    for (const [name, layer] of Object.entries(world.layers)) {
      layer.visible = !hidden.includes(name as WorldLayer);
    }
    const lots = props.flatMap((prop) => lotOf(prop) ?? []);
    for (const item of world.layers.city.children) item.visible = !isOnLot(item, lots);
    showTownEdge(world, place);
    if (!place) return;
    const key = JSON.stringify(place);
    current = built.get(key) ?? buildPlace(place);
    built.set(key, current);
    world.root.add(current.group);
  };
  return { show, update: (seconds: number) => current?.update?.(seconds) };
}
