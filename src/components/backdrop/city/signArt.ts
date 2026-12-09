// Shop signs, painted twice: on the colour map (by day) and on the light map (what glows at night).
import type { Shop } from './shopList';

export type Box = { x: number; y: number; w: number; h: number };
type Ctx = CanvasRenderingContext2D;

const FONT = '"Arial Black", "Segoe UI Black", "Segoe UI", system-ui, sans-serif';

/** Writes `text` centred in `box` at the biggest size up to `max` px that fits: never squeezed. */
function write(ctx: Ctx, text: string, box: Box, max: number, fill: string, weight = 900) {
  let size = max;
  ctx.font = `${weight} ${size}px ${FONT}`;
  while (size > 9 && ctx.measureText(text).width > box.w) {
    size -= 1;
    ctx.font = `${weight} ${size}px ${FONT}`;
  }
  ctx.fillStyle = fill;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, box.x + box.w / 2, box.y + box.h / 2 + size * 0.04);
}

/** The name, and the small second line under it when there is one. */
function lines(shop: Shop, box: Box, pad: number): [Box, Box | null] {
  const inner = { x: box.x + pad, y: box.y, w: box.w - pad * 2, h: box.h };
  if (!shop.sub) return [inner, null];
  const nameHeight = box.h * 0.64;
  return [
    { ...inner, h: nameHeight },
    { ...inner, y: box.y + nameHeight - 4, h: box.h - nameHeight },
  ];
}

function paintBox([paint, light]: Ctx[], shop: Shop, box: Box) {
  const [name, sub] = lines(shop, box, 12);
  paint.fillStyle = shop.bg;
  paint.fillRect(box.x, box.y, box.w, box.h);
  paint.fillStyle = 'rgba(255,255,255,0.18)'; // the panel's lit top edge
  paint.fillRect(box.x, box.y, box.w, 3);
  paint.fillStyle = 'rgba(0,0,0,0.35)';
  paint.fillRect(box.x, box.y + box.h - 4, box.w, 4);
  write(paint, shop.name, name, sub ? 34 : 40, shop.ink);
  if (sub) write(paint, shop.sub ?? '', sub, 15, shop.ink, 700);
  light.fillStyle = shop.bg;
  light.globalAlpha = 0.55;
  light.fillRect(box.x, box.y, box.w, box.h);
  light.globalAlpha = 1;
  write(light, shop.name, name, sub ? 34 : 40, '#ffffff');
  if (sub) write(light, shop.sub ?? '', sub, 15, '#ffffff', 700);
}

function paintLetters([paint, light]: Ctx[], shop: Shop, box: Box) {
  const [name, sub] = lines(shop, box, 10);
  paint.fillStyle = '#1b1d20';
  paint.fillRect(box.x, box.y, box.w, box.h);
  // 3D letters: a dark copy shifted down-right, then the face.
  write(paint, shop.name, { ...name, x: name.x + 2, y: name.y + 3 }, 38, '#000000');
  write(paint, shop.name, name, 38, shop.ink);
  if (sub) write(paint, shop.sub ?? '', sub, 14, '#d0d0d0', 700);
  write(light, shop.name, name, 38, shop.ink);
  if (sub) write(light, shop.sub ?? '', sub, 14, '#ffffff', 700);
}

function paintLed([paint, light]: Ctx[], shop: Shop, box: Box) {
  const [name, sub] = lines(shop, box, 12);
  paint.fillStyle = shop.bg;
  paint.fillRect(box.x, box.y, box.w, box.h);
  for (const ctx of [paint, light]) {
    write(ctx, shop.name, name, 30, shop.ink);
    if (sub) write(ctx, shop.sub ?? '', sub, 15, '#ffffff', 700);
    // Dot-matrix look: a fine dark grid over the lit letters.
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    for (let x = box.x; x < box.x + box.w; x += 4) ctx.fillRect(x, box.y, 1, box.h);
    for (let y = box.y; y < box.y + box.h; y += 4) ctx.fillRect(box.x, y, box.w, 1);
  }
  paint.strokeStyle = '#3a3a3a';
  paint.lineWidth = 4;
  paint.strokeRect(box.x + 2, box.y + 2, box.w - 4, box.h - 4);
}

function paintBadge([paint, light]: Ctx[], shop: Shop, box: Box) {
  const square = { x: box.x, y: box.y, w: box.h, h: box.h };
  const rest = { x: box.x + box.h, y: box.y, w: box.w - box.h, h: box.h };
  const [name, sub] = lines(shop, rest, 8);
  paint.fillStyle = '#f8f9fa';
  paint.fillRect(box.x, box.y, box.w, box.h);
  paint.fillStyle = shop.bg;
  paint.fillRect(square.x, square.y, square.w, square.h);
  write(paint, shop.icon ?? '', square, 46, '#ffffff');
  write(paint, shop.name, name, sub ? 30 : 34, shop.ink);
  if (sub) write(paint, shop.sub ?? '', sub, 14, '#495057', 700);
  light.fillStyle = 'rgba(255,255,255,0.5)';
  light.fillRect(rest.x, rest.y, rest.w, rest.h);
  light.fillStyle = shop.bg;
  light.fillRect(square.x, square.y, square.w, square.h);
  write(light, shop.icon ?? '', square, 46, '#ffffff');
  write(light, shop.name, name, sub ? 30 : 34, shop.ink);
}

const PAINTERS = { box: paintBox, letters: paintLetters, led: paintLed, badge: paintBadge };

/** Paints the shop's sign into `box` on the colour and light maps. */
export function paintSign(paint: Ctx, light: Ctx, shop: Shop, box: Box) {
  PAINTERS[shop.style]([paint, light], shop, box);
}

/** A small lit sign in the window: open, sale or new. */
export function paintWindowCard(paint: Ctx, light: Ctx, box: Box, text: string, color: string) {
  paint.fillStyle = '#fdfdfd';
  paint.fillRect(box.x, box.y, box.w, box.h);
  write(paint, text, { ...box, x: box.x + 3, w: box.w - 6 }, 15, color);
  light.fillStyle = 'rgba(255,255,255,0.6)';
  light.fillRect(box.x, box.y, box.w, box.h);
  write(light, text, { ...box, x: box.x + 3, w: box.w - 6 }, 15, color);
}
