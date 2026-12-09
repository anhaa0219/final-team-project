import { CanvasTexture, SRGBColorSpace } from 'three';
import { seeded } from './cityPlan';
import { context2d, makeCanvas } from './facadeArt';

/**
 * A sprig of leaves on a transparent card, painted in light greys so the season's foliage colour
 * can tint it. Alpha fades toward the edges, so raising alphaTest thins the crown leaf by leaf.
 */
export function leafTexture(): CanvasTexture {
  const canvas = makeCanvas(256, 256);
  const context = context2d(canvas);
  const random = seeded(909);
  for (let i = 0; i < 70; i++) {
    const angle = random() * Math.PI * 2;
    const distance = Math.sqrt(random()) * 100;
    const x = 128 + Math.cos(angle) * distance;
    const y = 128 + Math.sin(angle) * distance;
    const fade = 1 - distance / 130;
    const light = 70 + random() * 30;
    context.save();
    context.translate(x, y);
    context.rotate(random() * Math.PI * 2);
    context.fillStyle = `hsla(90 12% ${light}% / ${0.55 + fade * 0.45})`;
    context.beginPath();
    context.ellipse(0, 0, 9 + random() * 7, 4 + random() * 3, 0, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = `hsla(90 10% ${light - 25}% / 0.6)`;
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(-10, 0);
    context.lineTo(10, 0);
    context.stroke();
    context.restore();
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
