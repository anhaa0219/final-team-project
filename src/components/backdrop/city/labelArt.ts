import { CanvasTexture, SpriteMaterial, SRGBColorSpace } from 'three';
import { context2d, makeCanvas } from './facadeArt';

const HEIGHT = 112;
const PILL = 84;
const FONT = '700 42px system-ui, "Segoe UI", Roboto, sans-serif';

/**
 * A map-style name tag: a dark pill with a yellow dot and the name, and a small pointer under
 * it. Anchored at the pointer's tip so it sits right on the building it names.
 */
export function labelMaterial(text: string): { material: SpriteMaterial; aspect: number } {
  const measure = context2d(makeCanvas(8, 8));
  measure.font = FONT;
  const width = Math.ceil(measure.measureText(text).width) + 96;
  const canvas = makeCanvas(width, HEIGHT);
  const context = context2d(canvas);
  context.fillStyle = 'rgba(30,31,35,0.88)';
  context.beginPath();
  context.roundRect(2, 2, width - 4, PILL, PILL / 2);
  context.moveTo(width / 2 - 14, PILL);
  context.lineTo(width / 2, HEIGHT - 2);
  context.lineTo(width / 2 + 14, PILL);
  context.fill();
  context.strokeStyle = 'rgba(255,196,0,0.85)';
  context.lineWidth = 3;
  context.beginPath();
  context.roundRect(3.5, 3.5, width - 7, PILL - 3, (PILL - 3) / 2);
  context.stroke();
  context.fillStyle = '#ffc400';
  context.beginPath();
  context.arc(40, PILL / 2 + 2, 9, 0, Math.PI * 2);
  context.fill();
  context.font = FONT;
  context.fillStyle = '#ffffff';
  context.textBaseline = 'middle';
  context.fillText(text, 62, PILL / 2 + 3);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  const material = new SpriteMaterial({
    map,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    sizeAttenuation: false,
    opacity: 0,
  });
  return { material, aspect: width / HEIGHT };
}
