import * as THREE from 'three';
import { material } from '@/lib/scene/box';
import { canvasTexture } from '@/lib/scene/textures';
import { SIGNS } from '@/lib/questions/signCatalog';
import { makeLabel } from '@/lib/scene/overlays';
import { drawShape } from '@/lib/scene/signArt';
import { drawGlyph } from '@/lib/scene/signGlyph';
import { SIGN_PICTURES } from '@/lib/scene/signPictures';
import { paintSignImage, signImageUrl } from '@/lib/scene/signImages';
import {
  drawMainRoadPlate,
  drawPedestrianWarning,
  drawStraightOrRight,
} from '@/lib/scene/signCustom';
import type { Face, SignDef, SignType } from '@/lib/questions/types';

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
  const picture = SIGN_PICTURES[type];
  if (picture) return picture(ctx);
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

const IMAGE_PX = 256;

/** The official picture once it loads (blank until then); the hand drawing if it has none or fails. */
function signTexture(type: SignType) {
  const url = signImageUrl(type);
  if (!url || typeof Image === 'undefined') return canvasTexture(128, (ctx) => drawSign(ctx, type));
  const texture = canvasTexture(IMAGE_PX, () => undefined);
  const ctx = (texture.image as HTMLCanvasElement).getContext('2d');
  if (!ctx) return texture;
  const image = new Image();
  image.onload = () => {
    paintSignImage(ctx, IMAGE_PX, image, type);
    texture.needsUpdate = true;
  };
  image.onerror = () => {
    console.error(`Sign picture ${url} did not load; drawing it instead.`);
    ctx.scale(IMAGE_PX / 128, IMAGE_PX / 128);
    drawSign(ctx, type);
    texture.needsUpdate = true;
  };
  image.src = url;
  return texture;
}

function plateMesh(type: SignType, y: number) {
  const map = signTexture(type);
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
