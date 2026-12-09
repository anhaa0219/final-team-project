import type { SignSpec } from '@/app/tests/_lib/signCatalog';

// Emoji-г тусдаа canvas дээр зурж, зөвхөн хэлбэрийг нь нэг өнгөөр (хар/цагаан) будна
function tintedGlyph(glyph: string, ink: string, size: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.font = `${size}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(glyph, 64, 68);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = ink;
  ctx.fillRect(0, 0, 128, 128);
  return canvas;
}

// Багана дээр гарам хүртэлх зайг ташуу улаан зураасаар (1–3) заана
function drawStripes(ctx: CanvasRenderingContext2D, count: number, ink: string) {
  ctx.strokeStyle = ink;
  ctx.lineWidth = 9;
  for (let i = 0; i < count; i++) {
    const y = 40 + i * 24 - (count - 1) * 12;
    ctx.beginPath();
    ctx.moveTo(43, y + 22);
    ctx.lineTo(85, y);
    ctx.stroke();
  }
}

export function drawGlyph(ctx: CanvasRenderingContext2D, spec: SignSpec, ink: string) {
  if (spec.shape === 'railPost') return drawStripes(ctx, Number(spec.text ?? 1), ink);
  const isTriangle = spec.shape === 'warn';
  const offset = isTriangle ? 12 : 0;
  if (spec.glyph) {
    const size = spec.glyph.length > 2 ? 30 : isTriangle ? 44 : 56;
    ctx.drawImage(tintedGlyph(spec.glyph, ink, size), 0, offset);
  }
  if (spec.text) {
    const size = spec.text.length > 4 ? 26 : spec.text.length > 2 ? 34 : 52;
    ctx.font = `bold ${size}px Arial, sans-serif`;
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spec.text, 64, 66 + offset);
  }
  if (spec.slash) {
    ctx.strokeStyle = spec.shape === 'prohibit' ? '#c8102e' : '#222';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(spec.shape === 'plate' ? 10 : 26, spec.shape === 'plate' ? 92 : 102);
    ctx.lineTo(spec.shape === 'plate' ? 118 : 102, spec.shape === 'plate' ? 36 : 26);
    ctx.stroke();
  }
}
