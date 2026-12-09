// Ground-floor shops: four 7 m storefronts per texture, with glowing signs and windows at night.
import { context2d, makeCanvas, type FacadeCanvases } from './facadeArt';
import { seeded } from './cityPlan';

const WIDTH = 1024;
const HEIGHT = 192;
const SHOP = WIDTH / 4;

const SHOPS = [
  ['КАФЕ', '#b5122b'],
  ['ЭМИЙН САН', '#0f8f5a'],
  ['НОМЫН ДЭЛГҮҮР', '#20407a'],
  ['ХҮНС', '#d98a00'],
  ['ЦЭЦЭГ', '#a12d7c'],
  ['ТАЛХ БООВ', '#8a4b1c'],
  ['ГОО САЙХАН', '#c2185b'],
  ['ХУВЦАС', '#1f1f1f'],
] as const;

function paintShop(
  canvases: [CanvasRenderingContext2D, CanvasRenderingContext2D, CanvasRenderingContext2D],
  index: number,
  slot: number,
  random: () => number,
) {
  const [paint, light, shine] = canvases;
  const [name, brand] = SHOPS[index];
  const left = slot * SHOP;
  const sign = { x: left + 14, y: 14, w: SHOP - 28, h: 40 };
  const glass = { x: left + 16, y: 64, w: SHOP - 32, h: HEIGHT - 70 };
  const door = { x: glass.x + (random() < 0.5 ? 8 : glass.w - 58), w: 50 };

  paint.fillStyle = brand;
  paint.fillRect(sign.x, sign.y, sign.w, sign.h);
  paint.fillStyle = '#ffffff';
  paint.font = 'bold 24px system-ui, sans-serif';
  paint.textAlign = 'center';
  paint.textBaseline = 'middle';
  paint.fillText(name, sign.x + sign.w / 2, sign.y + sign.h / 2 + 1, sign.w - 16);
  light.fillStyle = '#ffffff';
  light.font = paint.font;
  light.textAlign = 'center';
  light.textBaseline = 'middle';
  light.fillText(name, sign.x + sign.w / 2, sign.y + sign.h / 2 + 1, sign.w - 16);

  const reflection = paint.createLinearGradient(0, glass.y, 0, glass.y + glass.h);
  reflection.addColorStop(0, '#6f8091');
  reflection.addColorStop(0.5, '#2a333c');
  reflection.addColorStop(1, '#151a1f');
  paint.fillStyle = reflection;
  paint.fillRect(glass.x, glass.y, glass.w, glass.h);
  const interior = light.createLinearGradient(0, glass.y, 0, glass.y + glass.h);
  interior.addColorStop(0, '#fff1d6');
  interior.addColorStop(1, '#a66a2c');
  light.fillStyle = interior;
  light.fillRect(glass.x, glass.y, glass.w, glass.h);
  for (let i = 0; i < 7; i++) {
    const item = { x: glass.x + 10 + random() * (glass.w - 40), w: 14 + random() * 26 };
    const top = glass.y + glass.h - 20 - random() * 50;
    paint.fillStyle = `hsl(${random() * 360} 35% 32%)`; // shelves and goods in the window
    paint.fillRect(item.x, top, item.w, glass.y + glass.h - top);
    light.fillStyle = `hsl(${random() * 360} 45% 45%)`;
    light.fillRect(item.x, top, item.w, glass.y + glass.h - top);
  }
  paint.fillStyle = '#0d1013';
  paint.fillRect(door.x, glass.y + 6, door.w, glass.h - 6);
  paint.strokeStyle = '#9aa1a8';
  paint.lineWidth = 4;
  paint.strokeRect(glass.x, glass.y, glass.w, glass.h);
  shine.fillStyle = '#141414';
  shine.fillRect(glass.x, glass.y, glass.w, glass.h);
}

/** Storefront strip `variant` (0 or 1): four shops between stone pillars. */
export function paintStorefront(variant: number, stone: HTMLImageElement | null): FacadeCanvases {
  const [color, glow, rough] = [
    makeCanvas(WIDTH, HEIGHT),
    makeCanvas(WIDTH, HEIGHT),
    makeCanvas(WIDTH, HEIGHT),
  ];
  const contexts = [context2d(color), context2d(glow), context2d(rough)] as [
    CanvasRenderingContext2D,
    CanvasRenderingContext2D,
    CanvasRenderingContext2D,
  ];
  const [paint, light, shine] = contexts;
  paint.fillStyle = '#4a4744';
  paint.fillRect(0, 0, WIDTH, HEIGHT);
  const pattern = stone ? paint.createPattern(stone, 'repeat') : null;
  if (pattern) {
    pattern.setTransform(new DOMMatrix([0.12, 0, 0, 0.12, 0, 0]));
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
  for (let slot = 0; slot < 4; slot++) paintShop(contexts, variant * 4 + slot, slot, random);
  return { color, glow, rough };
}
