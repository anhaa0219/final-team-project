// Paints one facade tile (8 bays × 8 floors) three times: colour, night lights, roughness.
import { seeded } from './cityPlan';

export const TILE_PX = 1024;
const CELL = TILE_PX / 8;

type Canvas = HTMLCanvasElement;
export type FacadeCanvases = { color: Canvas; glow: Canvas; rough: Canvas };
type Rect = { x: number; y: number; w: number; h: number };
type Pane = Rect & { lit: boolean; tone: string; shade: number };
type Look = { frame: string; sill: boolean; pane: [number, number, number]; wallScale: number };

// Window size inside a 128 px cell: width, height, top margin.
const LOOKS: Look[] = [
  { frame: '#e9e4da', sill: true, pane: [56, 74, 26], wallScale: 0.09 }, // brick
  { frame: '#3a3836', sill: true, pane: [66, 70, 28], wallScale: 0.16 }, // plaster
  { frame: '#6d737b', sill: false, pane: [100, 78, 24], wallScale: 0.12 }, // concrete
];
const TONES = ['#ffd59a', '#ffe7c2', '#fff4e0', '#cfe2ff', '#ffc27a', '#b9d4ff'];

export function makeCanvas(width = TILE_PX, height = TILE_PX) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export function context2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D is not available');
  return context;
}

function planPanes(style: number, random: () => number): Pane[] {
  const panes: Pane[] = [];
  const glass = style === 3;
  for (let floor = 0; floor < 8; floor++) {
    const floorLit = random() < 0.55;
    for (let bay = 0; bay < 8; bay++) {
      const [w, h, top] = glass ? [CELL - 6, CELL - 30, 4] : LOOKS[style].pane;
      const lit = glass ? floorLit && random() < 0.8 : random() < 0.42;
      panes.push({
        x: bay * CELL + (CELL - w) / 2,
        y: floor * CELL + top,
        w,
        h,
        lit,
        tone: glass ? '#e6efff' : TONES[Math.floor(random() * TONES.length)],
        shade: random(),
      });
    }
  }
  return panes;
}

function paintWall(
  context: CanvasRenderingContext2D,
  style: number,
  wall: HTMLImageElement | null,
) {
  context.fillStyle = style === 3 ? '#26303a' : '#7b746c';
  context.fillRect(0, 0, TILE_PX, TILE_PX);
  if (style === 3 || !wall) return;
  const pattern = context.createPattern(wall, 'repeat');
  if (!pattern) return;
  const scale = LOOKS[style].wallScale;
  pattern.setTransform(new DOMMatrix([scale, 0, 0, scale, 0, 0]));
  context.fillStyle = pattern;
  context.fillRect(0, 0, TILE_PX, TILE_PX);
  for (let floor = 0; floor < 8; floor++) {
    context.fillStyle = 'rgba(0,0,0,0.10)'; // grime under each floor slab
    context.fillRect(0, floor * CELL + CELL - 10, TILE_PX, 10);
  }
  if (style === 0) return;
  // Plaster and panels go light grey so each building's paint colour tints them cleanly.
  context.globalCompositeOperation = 'saturation';
  context.fillStyle = '#888';
  context.fillRect(0, 0, TILE_PX, TILE_PX);
  context.globalCompositeOperation = 'screen';
  context.fillStyle = 'rgb(105,105,105)';
  context.fillRect(0, 0, TILE_PX, TILE_PX);
  context.globalCompositeOperation = 'source-over';
}

function paintPane(context: CanvasRenderingContext2D, pane: Pane, style: number) {
  const { x, y, w, h, shade } = pane;
  const sky = context.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, `hsl(210 ${18 + shade * 10}% ${50 + shade * 14}%)`);
  sky.addColorStop(0.55, `hsl(212 20% ${26 + shade * 8}%)`);
  sky.addColorStop(1, 'hsl(214 22% 14%)');
  context.fillStyle = sky;
  context.fillRect(x, y, w, h);
  if (style !== 3 && shade > 0.62) {
    context.fillStyle = 'rgba(226,214,190,0.55)'; // a drawn curtain
    context.fillRect(x + w * 0.55, y + 4, w * 0.4, h - 8);
  }
  context.fillStyle = 'rgba(0,0,0,0.45)'; // recess shadow
  context.fillRect(x, y, w, 5);
  context.fillRect(x, y, 4, h);
  if (style === 3) {
    context.fillStyle = '#11161c'; // spandrel and mullions
    context.fillRect(x - 3, y + h, w + 6, CELL - h);
    context.fillRect(x + w / 2 - 1.5, y, 3, h);
    return;
  }
  const look = LOOKS[style];
  context.strokeStyle = look.frame;
  context.lineWidth = 5;
  context.strokeRect(x, y, w, h);
  context.fillStyle = look.frame;
  context.fillRect(x + w / 2 - 2, y, 4, h);
  if (!look.sill) return;
  context.fillStyle = '#cfcac0';
  context.fillRect(x - 6, y + h, w + 12, 6);
  context.fillStyle = 'rgba(0,0,0,0.3)';
  context.fillRect(x - 6, y + h + 6, w + 12, 5);
}

function paintGlow(context: CanvasRenderingContext2D, pane: Pane) {
  if (!pane.lit) return;
  const { x, y, w, h, tone, shade } = pane;
  const light = context.createRadialGradient(x + w / 2, y + h, 2, x + w / 2, y + h * 0.6, h);
  light.addColorStop(0, tone);
  light.addColorStop(1, `rgba(40,30,20,${0.5 + shade * 0.3})`);
  context.fillStyle = light;
  context.fillRect(x + 4, y + 5, w - 4, h - 5);
  if (shade > 0.62) {
    context.fillStyle = 'rgba(60,40,20,0.55)';
    context.fillRect(x + w * 0.55, y + 4, w * 0.4, h - 8);
  }
}

/** Colour, emissive and roughness canvases for one facade style (0 brick … 3 glass). */
export function paintFacade(style: number, wall: HTMLImageElement | null): FacadeCanvases {
  const panes = planPanes(style, seeded(101 + style * 37));
  const [color, glow, rough] = [makeCanvas(), makeCanvas(), makeCanvas()];
  const [paint, light, shine] = [context2d(color), context2d(glow), context2d(rough)];
  paintWall(paint, style, wall);
  light.fillRect(0, 0, TILE_PX, TILE_PX); // fillStyle starts black
  // Green = roughness; red = "wall" mask, where each building's own colour is applied.
  shine.fillStyle = style === 3 ? 'rgb(255,85,0)' : 'rgb(255,226,0)';
  shine.fillRect(0, 0, TILE_PX, TILE_PX);
  for (const pane of panes) {
    paintPane(paint, pane, style);
    paintGlow(light, pane);
    shine.fillStyle = style === 3 ? 'rgb(255,22,0)' : 'rgb(0,22,0)';
    shine.fillRect(pane.x, pane.y, pane.w, pane.h);
  }
  return { color, glow, rough };
}
