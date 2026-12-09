import { BoxGeometry, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { FACADE_TILE, SHOP_HEIGHT, STYLE_COUNT, type Building } from './cityPlan';

const SHOP_TILE = { width: 28, height: SHOP_HEIGHT };

/**
 * A box whose side faces tile a facade texture at real-world scale (`tile` metres per texture),
 * shifted by whole bays/floors so neighbouring buildings don't line up. Roof and floor get a
 * plain wall corner of the texture.
 */
function facadeBox(
  building: Building,
  height: number,
  tile: { width: number; height: number },
  offset: [number, number],
): BoxGeometry {
  const box = new BoxGeometry(building.depth, height, building.width);
  const uv = box.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) {
    const face = Math.floor(i / 4);
    const along = face < 2 ? building.width : face > 3 ? building.depth : 0;
    if (along === 0) {
      uv.setXY(i, 0.005, 0.005);
      continue;
    }
    uv.setXY(
      i,
      offset[0] + (uv.getX(i) * along) / tile.width,
      offset[1] + (uv.getY(i) * height) / tile.height,
    );
  }
  return box;
}

const mergeOrNull = (parts: BufferGeometry[]) => (parts.length ? mergeGeometries(parts) : null);

export type BuildingGeometry = {
  facades: (BufferGeometry | null)[]; // one merged geometry per facade style
  shops: (BufferGeometry | null)[]; // per storefront variant
  trim: BufferGeometry | null; // parapets and shop canopies
};

/** All buildings of one block, merged so the block costs only a handful of draw calls. */
export function buildBuildings(buildings: Building[]): BuildingGeometry {
  const facades: BufferGeometry[][] = Array.from({ length: STYLE_COUNT }, () => []);
  const shops: BufferGeometry[][] = [[], []];
  const trim: BufferGeometry[] = [];

  for (const building of buildings) {
    const { x, z, side, depth, width, height } = building;
    const bays = FACADE_TILE.bays;
    const upper = facadeBox(building, height, FACADE_TILE, [building.u / bays, building.v / bays]);
    upper.translate(x, SHOP_HEIGHT + height / 2, z);
    facades[building.style].push(upper);

    const shop = facadeBox(building, SHOP_HEIGHT, SHOP_TILE, [building.u * 0.25, 0]);
    shop.translate(x, SHOP_HEIGHT / 2, z);
    shops[building.shop].push(shop);

    const parapet = new BoxGeometry(depth + 0.4, 0.7, width + 0.1);
    parapet.translate(x, SHOP_HEIGHT + height + 0.35, z);
    const frontX = x - (side * depth) / 2;
    const canopy = new BoxGeometry(1.4, 0.22, width - 0.6);
    canopy.translate(frontX - side * 0.7, SHOP_HEIGHT + 0.05, z);
    trim.push(parapet, canopy);
  }

  return {
    facades: facades.map(mergeOrNull),
    shops: shops.map(mergeOrNull),
    trim: mergeOrNull(trim),
  };
}
