// How OSM tags become scene parameters: building height, facade style and colour, road widths.

// Facade styles the backdrop paints: 0 brick, 1 plaster, 2 concrete panel, 3 glass.
const [BRICK, PLASTER, PANEL, GLASS] = [0, 1, 2, 3];
const FLOOR = 3.3;

/**
 * Landmarks around Sükhbaatar Square, looked up by OSM name. OSM has their outlines and most
 * floor counts; colours (and a few heights OSM gets wrong) come from photos of the buildings.
 */
const LANDMARKS = {
  // OSM says 1 floor. Its outline includes the Chinggis Khaan memorial portico, which the scene
  // builds as an open colonnade, so the palace walls start behind it (x ≥ setback on this route).
  'Засгийн газрын ордон': { style: PLASTER, tint: '#ecebe6', height: 26, setback: 336 },
  'Улсын дуурь бүжгийн эрдмийн театр': { style: PLASTER, tint: '#e9a48f', height: 21 },
  'Монголын хөрөнгийн бирж': { style: PLASTER, tint: '#e6a7a2' },
  'Төв шуудан': { style: PLASTER, tint: '#d6d0c4' },
  'Блю скай товер': { style: GLASS, tint: '#5b93d8' },
  'Централ товер': { style: GLASS, tint: '#7b97ad' },
  "City Governor's Office": {
    style: PLASTER,
    tint: '#efe2c4',
    height: 15,
    label: 'Нийслэлийн захиргаа',
  },
  'Монголын үндэсний түүхийн музей': { style: PLASTER, tint: '#e2d4b4' },
  'Улаанбаатар зочид буудал': { style: PLASTER, tint: '#ead9b5' },
  'Тусгаар тогтнолын ордон': { style: GLASS, tint: '#a9bccb' },
  'ICC цамхаг': { style: GLASS, tint: '#7fa3bf' },
  'Бодь цамхаг': { style: GLASS, tint: '#6d8fb3' },
  'Голомт банк': { style: PLASTER, tint: '#d9cdb7', label: false },
  'Монгол Улсын Дээд шүүх': { style: PLASTER, tint: '#e6dfcf', label: false },
  Монголбанк: { style: PLASTER, tint: '#e3d7bd' },
  'Төрийн банк': { style: GLASS, tint: '#8aa7bd' },
  'Улсын их дэлгүүр': { style: PLASTER, tint: '#e9d9b4' },
};
export const SQUARE_NAME = 'Сүхбаатарын талбай';

const PASTELS = ['#e9dabb', '#eac9ab', '#ddc9a3', '#e3bcaa', '#d9d5cd', '#cdd6c6', '#e7ddca'];
const PANELS = ['#e3ded4', '#d7d1c7', '#ece3d0', '#dacfba', '#cfd3d6'];
const GLASSES = ['#7fa2c4', '#71889b', '#8fb0b8', '#5f7ea3', '#9aa9b4'];

const hash = (id) => {
  let value = id % 2147483647;
  return () => (value = (value * 16807) % 2147483647) / 2147483647;
};
const pick = (list, random) => list[Math.floor(random() * list.length)];
const toInt = (hex) => parseInt(hex.slice(1), 16);

function floorsOf(tags, random) {
  const levels = parseFloat(tags['building:levels']);
  if (levels > 0 && levels <= 35) return levels; // taller unverified tags are usually plans
  const type = tags.building;
  if (['garage', 'garages', 'shed', 'kiosk', 'roof', 'service', 'hut'].includes(type)) return 1;
  if (['house', 'detached'].includes(type)) return 2;
  if (type === 'apartments') return 5 + Math.floor(random() * 5);
  return 2 + Math.floor(random() * 4);
}

/** Height (m), base (m), facade style and tint for one OSM building. */
export function describeBuilding(element) {
  const tags = element.tags ?? {};
  const random = hash(element.id);
  const landmark = LANDMARKS[tags.name];
  const tagged = parseFloat(tags.height);
  const floors = floorsOf(tags, random);
  const height = landmark?.height ?? (tagged > 0 ? tagged : floors * FLOOR + 1);
  const base = parseFloat(tags.min_height) || 0;
  if (landmark)
    return { height, base, style: landmark.style, tint: toInt(landmark.tint), landmark };
  let style = PLASTER;
  if (height >= 36 || floors >= 12) style = GLASS;
  else if (tags.building === 'apartments' || (floors >= 5 && random() < 0.6)) style = PANEL;
  else if (floors <= 3 && random() < 0.12) style = BRICK;
  const palette = style === GLASS ? GLASSES : style === PANEL ? PANELS : PASTELS;
  const tint = style === BRICK ? 0xffffff : toInt(pick(palette, random));
  return { height, base, style, tint, landmark: null };
}

/** The floating name tag for a building (landmarks and towers), or null for none. */
export function labelOf(tags, description) {
  const { landmark, height } = description;
  if (!tags.name || landmark?.label === false) return null;
  if (landmark) return landmark.label ?? tags.name;
  return height >= 40 ? tags.name : null;
}

const ROAD_WIDTHS = {
  trunk: 10,
  primary: 11,
  secondary: 10,
  tertiary: 8,
  unclassified: 6.5,
  residential: 6.5,
  living_street: 6,
  service: 4.5,
  pedestrian: 5,
  footway: 2.4,
};
const PAVED = ['pedestrian', 'footway'];

/** Width and kind (0 asphalt, 1 paving) of a highway way, or null to skip it. */
export function describeRoad(tags) {
  const type = (tags.highway ?? '').replace('_link', '');
  const width = ROAD_WIDTHS[type];
  if (!width || tags.area === 'yes' || tags.tunnel === 'yes') return null;
  return { width, kind: PAVED.includes(type) ? 1 : 0 };
}

/** Ground areas: 0 square paving, 1 grass / park, 2 car park. */
export function describeArea(tags) {
  if (tags.name === SQUARE_NAME || tags.place === 'square' || tags.highway === 'pedestrian')
    return 0;
  if (['grass', 'village_green', 'meadow'].includes(tags.landuse)) return 1;
  if (['park', 'garden'].includes(tags.leisure) || tags.surface === 'grass') return 1;
  if (tags.amenity === 'parking') return 2;
  return null;
}

/** Statue pose from its name: riders, seated khans, everyone else standing. */
export function statueKind(name = '') {
  if (/Сүхбаатар|Хүлэг|Мухулай/.test(name)) return 'equestrian';
  if (/Хаан/.test(name)) return 'seated';
  return 'standing';
}
