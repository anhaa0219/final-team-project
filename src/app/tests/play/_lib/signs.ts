import * as THREE from 'three';
import { material } from '@/app/tests/play/_lib/box';
import { canvasTexture } from '@/app/tests/play/_lib/textures';
import type { Face, SignType } from '@/app/tests/_lib/types';

export const FACE_ANGLE: Record<Face, number> = {
  south: 0,
  north: Math.PI,
  east: Math.PI / 2,
  west: -Math.PI / 2,
};

// 1.20 «Явган хүний гарц» анхааруулах тэмдэг: улаан хүрээтэй гурвалжин
function drawPedestrianWarning(ctx: CanvasRenderingContext2D) {
  const triangle = (top: number, bottom: number, half: number) => {
    ctx.beginPath();
    ctx.moveTo(64, top);
    ctx.lineTo(64 + half, bottom);
    ctx.lineTo(64 - half, bottom);
    ctx.closePath();
    ctx.fill();
  };
  ctx.fillStyle = '#c8102e';
  triangle(6, 116, 60);
  ctx.fillStyle = '#fff';
  triangle(28, 104, 42);
  ctx.fillStyle = '#111';
  for (let i = 0; i < 4; i++) ctx.fillRect(36 + i * 15, 94, 9, 5);
  ctx.beginPath();
  ctx.arc(66, 50, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#111';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(64, 58);
  ctx.lineTo(60, 76);
  ctx.lineTo(50, 90);
  ctx.moveTo(60, 76);
  ctx.lineTo(70, 90);
  ctx.moveTo(63, 62);
  ctx.lineTo(53, 72);
  ctx.moveTo(63, 62);
  ctx.lineTo(73, 70);
  ctx.stroke();
}

// 4.1.4 «Шулуун болон баруун тийш явах»: цэнхэр дугуй, цагаан сум
function drawStraightOrRight(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(64, 64, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1f5fbf';
  ctx.beginPath();
  ctx.arc(64, 64, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.fillStyle = '#fff';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(52, 108);
  ctx.lineTo(52, 34);
  ctx.moveTo(52, 80);
  ctx.quadraticCurveTo(52, 62, 76, 62);
  ctx.stroke();
  for (const tip of [
    [52, 16, 36, 38, 68, 38],
    [98, 62, 76, 46, 76, 78],
  ]) {
    ctx.beginPath();
    ctx.moveTo(tip[0], tip[1]);
    ctx.lineTo(tip[2], tip[3]);
    ctx.lineTo(tip[4], tip[5]);
    ctx.closePath();
    ctx.fill();
  }
}

const DRAW: Record<SignType, (ctx: CanvasRenderingContext2D) => void> = {
  pedWarn: drawPedestrianWarning,
  straightRight: drawStraightOrRight,
};

export function makeSign(type: SignType, x: number, z: number, face: Face) {
  const group = new THREE.Group();
  const map = canvasTexture(128, (ctx) => DRAW[type](ctx));
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6), material('#59606b'));
  pole.position.y = 1.3;
  pole.castShadow = true;
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.9),
    new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: 0.5, roughness: 0.5 }),
  );
  plate.position.set(0, 2.35, 0.07);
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
  back.position.set(0, 2.35, 0.05);
  group.add(pole, plate, back);
  group.position.set(x, 0, z);
  group.rotation.y = FACE_ANGLE[face];
  return group;
}
