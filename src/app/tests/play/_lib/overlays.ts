import * as THREE from 'three';
import { box } from '@/app/tests/play/_lib/box';
import { buildPath, poseAt } from '@/app/tests/play/_lib/path';
import { makePaint } from '@/app/tests/play/_lib/paintMarks';
import { makeMedian } from '@/app/tests/play/_lib/props';
import { canvasTexture } from '@/app/tests/play/_lib/textures';
import type { MarkDef, PathStep } from '@/app/tests/_lib/types';
import { getAsphalt } from '@/app/tests/play/_lib/world';

// Өмнөд замын тэмдэглэгээ: хуучныг далдалж (cover), шинэ шугам зурна. flash — хариултын үед улаанаар анивчина
export function makeMarkings(marks: MarkDef[] = []) {
  const group = new THREE.Group();
  const flashing: THREE.MeshStandardMaterial[] = [];
  const white = new THREE.MeshStandardMaterial({ color: '#f4f4f4', roughness: 0.6 });
  for (const mark of marks) {
    if (mark.type === 'cover') {
      const length = mark.z1 - mark.z0;
      group.add(
        box([11.9, 0.012, length], getAsphalt(), [0, 0.047, (mark.z0 + mark.z1) / 2], false),
      );
      continue;
    }
    if (mark.type === 'paint') {
      group.add(makePaint(mark));
      continue;
    }
    if (mark.type === 'median') {
      group.add(makeMedian(mark.x, mark.width, mark.z0, mark.z1));
      continue;
    }
    const base = mark.color ? new THREE.MeshStandardMaterial({ color: mark.color }) : white;
    const paint = mark.flash ? base.clone() : base;
    if (mark.flash) flashing.push(paint);
    const line = (z0: number, z1: number) =>
      group.add(box([0.15, 0.01, z1 - z0], paint, [mark.x, 0.058, (z0 + z1) / 2], false));
    if (mark.type === 'solid') {
      line(mark.z0, mark.z1);
      continue;
    }
    for (let z = mark.z0; z < mark.z1; z += 3) line(z, Math.min(z + 1.6, mark.z1));
  }
  const flash = (seconds: number, on: boolean) => {
    const level = on ? 0.5 + 0.5 * Math.sin(seconds * 8) : 0;
    for (const paint of flashing) {
      paint.color.setRGB(0.96, 0.96 * (1 - level), 0.96 * (1 - level));
      paint.emissive.setRGB(level * 0.8, 0, 0);
    }
  };
  return { group, flash };
}

// Зурган дээрх шиг замд зурсан сум (хөдөлгөөний чиглэл)
export function makeArrow(steps: PathStep[], color: string, label?: string) {
  const path = buildPath(steps);
  const half = 0.32;
  const y = 0.075;
  const end = Math.max(0.5, path.length - 1.4);
  const positions: number[] = [];
  const indices: number[] = [];
  let count = 0;
  for (let d = 0; ; d = Math.min(end, d + 0.4)) {
    const p = poseAt(path, d);
    const px = Math.cos(p.angle);
    const pz = Math.sin(p.angle);
    positions.push(p.x - px * half, y, p.z - pz * half, p.x + px * half, y, p.z + pz * half);
    if (count) {
      const a = (count - 1) * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    count++;
    if (d >= end) break;
  }
  const tip = poseAt(path, end);
  const fx = Math.sin(tip.angle);
  const fz = -Math.cos(tip.angle);
  const px = Math.cos(tip.angle);
  const pz = Math.sin(tip.angle);
  const base = count * 2;
  positions.push(tip.x - px * 0.85, y, tip.z - pz * 0.85, tip.x + px * 0.85, y, tip.z + pz * 0.85);
  positions.push(tip.x + fx * 1.6, y, tip.z + fz * 1.6);
  indices.push(base, base + 1, base + 2);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  mesh.renderOrder = 3;
  if (label) {
    const tag = makeLabel(label);
    tag.position.set(tip.x + fx * 2.6, 1.2, tip.z + fz * 2.6);
    tag.scale.set(1.1, 1.1, 1);
    mesh.add(tag);
  }
  return mesh;
}

// Машины дээрх үсэг (А, Б, В)
export function makeLabel(text: string) {
  const map = canvasTexture(128, (ctx) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(64, 64, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#14213d';
    ctx.beginPath();
    ctx.arc(64, 64, 50, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 64px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 64, 68);
  });
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false }));
  sprite.scale.set(1.4, 1.4, 1);
  sprite.renderOrder = 10;
  return sprite;
}
