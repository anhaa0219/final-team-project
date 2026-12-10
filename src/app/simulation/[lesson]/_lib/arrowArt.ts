// White lane-arrow paint drawn on a transparent canvas: up = straight ahead.
import type { Turn } from '@/lib/simLevels/types';

type Draw = (ctx: CanvasRenderingContext2D, size: number) => void;

function head(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.09);
  ctx.lineTo(size * 0.08, size * 0.02);
  ctx.lineTo(-size * 0.08, size * 0.02);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTurns(turns: Turn[]): Draw {
  return (ctx, size) => {
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = ctx.strokeStyle = '#f2f2ee';
    ctx.lineWidth = size * 0.06;
    const mid = size / 2;
    const branchY = size * 0.55;
    ctx.beginPath();
    ctx.moveTo(mid, size * 0.98);
    ctx.lineTo(mid, branchY);
    ctx.stroke();
    if (turns.includes('straight')) {
      ctx.beginPath();
      ctx.moveTo(mid, branchY);
      ctx.lineTo(mid, size * 0.14);
      ctx.stroke();
      head(ctx, mid, size * 0.1, 0, size);
    }
    for (const side of ['left', 'right'] as const) {
      if (!turns.includes(side)) continue;
      const sign = side === 'left' ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(mid, branchY);
      ctx.quadraticCurveTo(mid, size * 0.36, mid + sign * size * 0.26, size * 0.36);
      ctx.stroke();
      head(ctx, mid + sign * size * 0.32, size * 0.36, (sign * Math.PI) / 2, size);
    }
  };
}

const CACHE = new Map<string, Draw>();

/** One stable draw function per turn set, so each texture is made once. */
export function arrowArt(turns: Turn[]): Draw {
  const key = turns.join('+');
  const cached = CACHE.get(key);
  if (cached) return cached;
  const draw = drawTurns(turns);
  CACHE.set(key, draw);
  return draw;
}
