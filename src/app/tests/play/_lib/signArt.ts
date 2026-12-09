// Замын тэмдгийн хэлбэр (128×128 canvas дээр): гурвалжин, дугуй, ромб, дөрвөлжин, найман өнцөгт
import type { SignShape } from '@/app/tests/_lib/signCatalog';

const RED = '#c8102e';
const BLUE = '#1f5fbf';

// points: x1, y1, x2, y2, ... дараалсан координат
function poly(ctx: CanvasRenderingContext2D, points: number[], color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < points.length; i += 2) {
    if (i === 0) ctx.moveTo(points[0], points[1]);
    else ctx.lineTo(points[i], points[i + 1]);
  }
  ctx.closePath();
  ctx.fill();
}

function disc(ctx: CanvasRenderingContext2D, radius: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(64, 64, radius, 0, Math.PI * 2);
  ctx.fill();
}

function octagon(radius: number) {
  return Array.from({ length: 8 }, (_, i) => {
    const angle = Math.PI / 8 + (i * Math.PI) / 4;
    return [64 + radius * Math.cos(angle), 64 + radius * Math.sin(angle)];
  }).flat();
}

// Хэлбэрийг зурж, дүрсийг ямар өнгөөр зурахыг буцаана
export function drawShape(ctx: CanvasRenderingContext2D, shape: SignShape): string {
  switch (shape) {
    case 'warn':
      poly(ctx, [64, 4, 124, 116, 4, 116], RED);
      poly(ctx, [64, 26, 106, 104, 22, 104], '#fff');
      return '#111';
    case 'yield':
      poly(ctx, [4, 10, 124, 10, 64, 122], RED);
      poly(ctx, [26, 22, 102, 22, 64, 100], '#fff');
      return '#111';
    case 'stop':
      poly(ctx, octagon(62), '#fff');
      poly(ctx, octagon(57), RED);
      return '#fff';
    case 'priority':
    case 'endPriority':
      poly(ctx, [64, 2, 126, 64, 64, 126, 2, 64], '#fff');
      poly(ctx, [64, 22, 106, 64, 64, 106, 22, 64], shape === 'priority' ? '#f6c000' : '#ddd');
      return '#111';
    case 'prohibit':
      disc(ctx, 62, RED);
      disc(ctx, 49, '#fff');
      return '#111';
    case 'noEntry':
      disc(ctx, 62, RED);
      ctx.fillStyle = '#fff';
      ctx.fillRect(22, 54, 84, 20);
      return '#fff';
    case 'noStop':
      disc(ctx, 62, RED);
      disc(ctx, 49, BLUE);
      return RED;
    case 'mandatory':
      disc(ctx, 62, '#fff');
      disc(ctx, 58, BLUE);
      return '#fff';
    case 'info':
      ctx.fillStyle = '#fff';
      ctx.fillRect(4, 4, 120, 120);
      ctx.fillStyle = BLUE;
      ctx.fillRect(9, 9, 110, 110);
      return '#fff';
    case 'service':
      ctx.fillStyle = BLUE;
      ctx.fillRect(14, 2, 100, 124);
      ctx.fillStyle = '#fff';
      ctx.fillRect(24, 12, 80, 80);
      return '#111';
    case 'railCross':
      for (const angle of [Math.PI / 5, -Math.PI / 5]) {
        ctx.save();
        ctx.translate(64, 64);
        ctx.rotate(angle);
        ctx.fillStyle = RED;
        ctx.fillRect(-62, -13, 124, 26);
        ctx.fillStyle = '#fff';
        ctx.fillRect(-56, -8, 112, 16);
        ctx.restore();
      }
      return 'none';
    case 'railPost':
      ctx.fillStyle = '#111';
      ctx.fillRect(38, 2, 52, 124);
      ctx.fillStyle = '#fff';
      ctx.fillRect(42, 6, 44, 116);
      return RED;
    case 'plate':
      ctx.fillStyle = '#111';
      ctx.fillRect(2, 30, 124, 68);
      ctx.fillStyle = '#fff';
      ctx.fillRect(6, 34, 116, 60);
      return '#111';
  }
}
