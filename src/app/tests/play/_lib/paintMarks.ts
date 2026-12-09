import * as THREE from 'three';
import { canvasTexture } from '@/app/tests/play/_lib/textures';
import type { PaintArt, PaintDef } from '@/app/tests/_lib/types';

type Draw = (ctx: CanvasRenderingContext2D, def: PaintDef) => void;

const stripes = (ctx: CanvasRenderingContext2D, count: number, vertical: boolean) => {
  for (let i = 0; i < count; i++) {
    const at = ((i + 0.25) * 256) / count;
    if (vertical) ctx.fillRect(at, 0, 128 / count, 256);
    else ctx.fillRect(0, at, 256, 128 / count);
  }
};

// Замын будгаар зурсан дүрсүүд (256×256 canvas-ыг w×d хэмжээтэй хавтгайд сунгана)
const ART: Record<PaintArt, Draw> = {
  text: (ctx, def) => {
    ctx.font = 'bold 150px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(def.text ?? '', 128, 140, 250);
  },
  zebra: (ctx) => stripes(ctx, 7, true),
  across: (ctx) => ctx.fillRect(0, 96, 256, 64),
  dashedAcross: (ctx) => {
    for (let x = 0; x < 256; x += 64) ctx.fillRect(x, 96, 36, 64);
  },
  teeth: (ctx) => {
    for (let x = 0; x < 256; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x + 8, 30);
      ctx.lineTo(x + 56, 30);
      ctx.lineTo(x + 32, 226);
      ctx.fill();
    }
  },
  hatch: (ctx) => {
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, 238, 238);
    for (let i = -256; i < 256; i += 52) {
      ctx.beginPath();
      ctx.moveTo(i, 256);
      ctx.lineTo(i + 256, 0);
      ctx.stroke();
    }
  },
  zigzag: (ctx) => {
    ctx.lineWidth = 16;
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) ctx.lineTo(i * 32, i % 2 ? 40 : 216);
    ctx.stroke();
  },
  triangle: (ctx) => {
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(128, 236);
    ctx.lineTo(236, 24);
    ctx.lineTo(20, 24);
    ctx.closePath();
    ctx.stroke();
  },
  box: (ctx) => {
    ctx.lineWidth = 16;
    ctx.strokeRect(8, 8, 240, 240);
    ctx.beginPath();
    ctx.moveTo(8, 8);
    ctx.lineTo(248, 248);
    ctx.moveTo(248, 8);
    ctx.lineTo(8, 248);
    ctx.stroke();
  },
  checker: (ctx) => {
    for (let i = 0; i < 4; i++) ctx.fillRect(0, i * 64, 256, 32);
  },
};

export function makePaint(def: PaintDef) {
  const color = def.color ?? '#f4f4f4';
  const map = canvasTexture(256, (ctx) => {
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ART[def.art](ctx, def);
  });
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(def.w, def.d),
    new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: 0.3, roughness: 0.6 }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.rotation.z = def.angle ?? 0;
  mesh.position.set(def.x, def.y ?? 0.062, def.z);
  mesh.receiveShadow = true;
  return mesh;
}
