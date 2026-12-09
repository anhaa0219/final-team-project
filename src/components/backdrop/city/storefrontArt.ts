// Ground-floor shops: four 7 m storefronts per texture between stone pillars, each with its own
// sign, window display, sometimes an awning and a card in the window. Lit windows glow at night.
import { seeded } from './cityPlan';
import { context2d, makeCanvas, type FacadeCanvases } from './facadeArt';
import { SHOPS, SHOPS_PER_STRIP, type Shop } from './shopList';
import { paintSign, paintWindowCard, type Box } from './signArt';

const WIDTH = 1280;
const HEIGHT = 240; // the 4.6 m shop storey
const SHOP = WIDTH / SHOPS_PER_STRIP;
const CARDS: [string, string][] = [
  ['НЭЭЛТТЭЙ', '#e03131'],
  ['ХЯМДРАЛ -30%', '#e8590c'],
  ['ШИНЭ', '#1971c2'],
  ['OPEN 24/7', '#2f9e44'],
];

type Ctx = CanvasRenderingContext2D;
type Maps = [Ctx, Ctx, Ctx]; // colour, light, roughness

/** Glass with the street reflected by day, a warm lit shop with goods on shelves at night. */
function paintWindow([paint, light, shine]: Maps, glass: Box, random: () => number) {
  const reflection = paint.createLinearGradient(0, glass.y, 0, glass.y + glass.h);
  reflection.addColorStop(0, '#7d8e9f');
  reflection.addColorStop(0.45, '#2e3842');
  reflection.addColorStop(1, '#151a1f');
  paint.fillStyle = reflection;
  paint.fillRect(glass.x, glass.y, glass.w, glass.h);
  const interior = light.createLinearGradient(0, glass.y, 0, glass.y + glass.h);
  interior.addColorStop(0, '#fff3dc');
  interior.addColorStop(1, '#a66a2c');
  light.fillStyle = interior;
  light.fillRect(glass.x, glass.y, glass.w, glass.h);
  for (let i = 0; i < 9; i++) {
    const item = { x: glass.x + 10 + random() * (glass.w - 44), w: 14 + random() * 30 };
    const top = glass.y + glass.h - 22 - random() * 62;
    paint.fillStyle = `hsl(${random() * 360} 35% 34%)`; // shelves and goods in the window
    paint.fillRect(item.x, top, item.w, glass.y + glass.h - top);
    light.fillStyle = `hsl(${random() * 360} 50% 48%)`;
    light.fillRect(item.x, top, item.w, glass.y + glass.h - top);
  }
  // A diagonal sheen so the glass reads as glass.
  paint.fillStyle = 'rgba(255,255,255,0.07)';
  paint.beginPath();
  paint.moveTo(glass.x + glass.w * 0.25, glass.y);
  paint.lineTo(glass.x + glass.w * 0.45, glass.y);
  paint.lineTo(glass.x + glass.w * 0.2, glass.y + glass.h);
  paint.lineTo(glass.x, glass.y + glass.h);
  paint.closePath();
  paint.fill();
  shine.fillStyle = '#141414';
  shine.fillRect(glass.x, glass.y, glass.w, glass.h);
}

function paintDoor([paint, light]: Maps, glass: Box, random: () => number) {
  const door = { x: glass.x + (random() < 0.5 ? 10 : glass.w - 72), y: glass.y + 6, w: 62 };
  paint.fillStyle = '#0d1013';
  paint.fillRect(door.x, door.y, door.w, glass.h - 6);
  paint.fillStyle = '#9aa1a8';
  paint.fillRect(door.x + door.w / 2 - 1, door.y + 4, 2, glass.h - 14); // the two leaves
  paint.fillRect(door.x + door.w / 2 - 12, door.y + glass.h * 0.45, 8, 3); // handles
  paint.fillRect(door.x + door.w / 2 + 4, door.y + glass.h * 0.45, 8, 3);
  light.fillStyle = '#5a3a1a';
  light.fillRect(door.x, door.y, door.w, glass.h - 6);
}

/** Striped canopy across the top of the window. */
function paintAwning(paint: Ctx, glass: Box, color: string) {
  const depth = 26;
  const stripe = 22;
  for (let x = glass.x - 6, i = 0; x < glass.x + glass.w + 6; x += stripe, i++) {
    paint.fillStyle = i % 2 === 0 ? color : '#f4f1ea';
    paint.fillRect(x, glass.y - 4, Math.min(stripe, glass.x + glass.w + 6 - x), depth);
  }
  paint.fillStyle = 'rgba(0,0,0,0.3)'; // its shadow on the glass
  paint.fillRect(glass.x, glass.y + depth - 4, glass.w, 10);
  for (let x = glass.x - 6; x < glass.x + glass.w + 6; x += 11) {
    paint.fillStyle = '#00000044'; // scalloped edge
    paint.beginPath();
    paint.arc(x + 5.5, glass.y + depth - 4, 5.5, 0, Math.PI);
    paint.fill();
  }
}

function paintShop(maps: Maps, shop: Shop, slot: number, random: () => number) {
  const [paint, light, shine] = maps;
  const left = slot * SHOP;
  const sign = { x: left + 12, y: 12, w: SHOP - 24, h: 64 };
  const glass = { x: left + 16, y: 88, w: SHOP - 32, h: HEIGHT - 92 };
  paintSign(paint, light, shop, sign);
  shine.fillStyle = '#6a6a6a'; // signs are a little glossy
  shine.fillRect(sign.x, sign.y, sign.w, sign.h);
  paintWindow(maps, glass, random);
  paintDoor(maps, glass, random);
  paint.strokeStyle = '#9aa1a8';
  paint.lineWidth = 5;
  paint.strokeRect(glass.x, glass.y, glass.w, glass.h);
  if (shop.awning) paintAwning(paint, glass, shop.bg);
  if (random() < 0.55) {
    const [text, color] = CARDS[Math.floor(random() * CARDS.length)];
    const card = { x: glass.x + glass.w / 2 - 20 + random() * 40, y: glass.y + 40, w: 92, h: 24 };
    paintWindowCard(paint, light, card, text, color);
  }
}

/** Storefront strip `variant` (0 … SHOP_STRIPS - 1): four shops between stone pillars. */
export function paintStorefront(variant: number, stone: HTMLImageElement | null): FacadeCanvases {
  const canvases = [
    makeCanvas(WIDTH, HEIGHT),
    makeCanvas(WIDTH, HEIGHT),
    makeCanvas(WIDTH, HEIGHT),
  ];
  const maps = canvases.map(context2d) as Maps;
  const [paint, light, shine] = maps;
  paint.fillStyle = '#4a4744';
  paint.fillRect(0, 0, WIDTH, HEIGHT);
  const pattern = stone ? paint.createPattern(stone, 'repeat') : null;
  if (pattern) {
    pattern.setTransform(new DOMMatrix([0.15, 0, 0, 0.15, 0, 0]));
    paint.fillStyle = pattern;
    paint.globalAlpha = 0.85;
    paint.fillRect(0, 0, WIDTH, HEIGHT);
    paint.globalAlpha = 1;
  }
  light.fillStyle = '#000';
  light.fillRect(0, 0, WIDTH, HEIGHT);
  shine.fillStyle = '#d0d0d0';
  shine.fillRect(0, 0, WIDTH, HEIGHT);
  const random = seeded(500 + variant * 71);
  for (let slot = 0; slot < SHOPS_PER_STRIP; slot++) {
    paintShop(maps, SHOPS[variant * SHOPS_PER_STRIP + slot], slot, random);
  }
  const [color, glow, rough] = canvases;
  return { color, glow, rough };
}
