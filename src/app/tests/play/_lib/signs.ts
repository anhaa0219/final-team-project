import * as THREE from 'three';
import { material } from '@/app/tests/play/_lib/box';
import { canvasTexture } from '@/app/tests/play/_lib/textures';
import { SIGNS } from '@/app/tests/_lib/signCatalog';
import { makeLabel } from '@/app/tests/play/_lib/overlays';
import { drawShape } from '@/app/tests/play/_lib/signArt';
import { drawGlyph } from '@/app/tests/play/_lib/signGlyph';
import {
  drawMainRoadPlate,
  drawPedestrianWarning,
  drawStraightOrRight,
} from '@/app/tests/play/_lib/signCustom';
import type { Face, SignDef, SignType } from '@/app/tests/_lib/types';

export const FACE_ANGLE: Record<Face, number> = {
  south: 0,
  north: Math.PI,
  east: Math.PI / 2,
  west: -Math.PI / 2,
};

// Гараар зурсан эсвэл каталогоос (хэлбэр + дүрс + бичвэр) зурах
function drawSign(ctx: CanvasRenderingContext2D, type: SignType) {
  if (type === 'pedWarn') return drawPedestrianWarning(ctx);
  if (type === 'straightRight') return drawStraightOrRight(ctx);
  if (type.startsWith('plateMain')) return drawMainRoadPlate(ctx, type.slice(9));
  if (type === 'straightLeft') {
    // Толин тусгал: «Шулуун болон зүүн тийш»
    ctx.translate(128, 0);
    ctx.scale(-1, 1);
    return drawStraightOrRight(ctx);
  }
  const spec = SIGNS[type];
  const ink = drawShape(ctx, spec.shape);
  drawGlyph(ctx, spec, ink);
}

function plateMesh(type: SignType, y: number) {
  const map = canvasTexture(128, (ctx) => drawSign(ctx, type));
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.9),
    new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: 0.5, roughness: 0.5 }),
  );
  plate.position.set(0, y, 0.07);
  const back = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.9),
    new THREE.MeshStandardMaterial({
      color: '#7d838c',
      alphaMap: map,
      transparent: true,
      alphaTest: 0.5,
    }),
  );
  back.rotation.y = Math.PI;
  back.position.set(0, y, 0.05);
  return [plate, back];
}

// Шон дээрх тэмдэг; below — доор нь нэмэлт хавтан эсвэл хоёр дахь тэмдэг
export function makeSign({ type, x, z, face, below, label }: SignDef) {
  const group = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6), material('#59606b'));
  pole.position.y = 1.3;
  pole.castShadow = true;
  group.add(pole, ...plateMesh(type, 2.35));
  if (below) group.add(...plateMesh(below, 1.5));
  if (label) {
    const tag = makeLabel(label);
    tag.position.y = 3.3;
    group.add(tag);
  }
  group.position.set(x, 0, z);
  group.rotation.y = FACE_ANGLE[face];
  return group;
}
