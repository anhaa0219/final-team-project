// A two-digit LED countdown on a canvas texture, redrawn only when the value or colour changes.
import { CanvasTexture, SRGBColorSpace } from 'three';

export type Countdown = {
  texture: CanvasTexture;
  show: (value: number | null, color: string) => void;
};

export function makeCountdown(): Countdown {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 96;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  let last = '';
  const show = (value: number | null, color: string) => {
    const key = `${value}:${color}`;
    if (key === last) return;
    last = key;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (value !== null) {
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.font = 'bold 78px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        String(Math.min(99, value)).padStart(2, '0'),
        canvas.width / 2,
        canvas.height / 2 + 4,
      );
    }
    texture.needsUpdate = true;
  };
  return { texture, show };
}
