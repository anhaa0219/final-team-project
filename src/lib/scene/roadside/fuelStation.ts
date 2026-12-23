import * as THREE from 'three';
import { box, material } from '@/lib/scene/box';
import { driveway, lotSurface } from '@/lib/scene/roadside/driveway';
import { canvasTexture } from '@/lib/scene/textures';

/** Where cars leave the station, measured along the road from its middle. */
export const FUEL_GATE = 9;

/** A filling station: a canopy over pumps, a kiosk, and a way in and out at each end. */
export function makeFuelStation() {
  const station = new THREE.Group();
  const white = material('#f2f4f6', { roughness: 0.5 });
  const red = material('#d7263d', { roughness: 0.5 });
  station.add(lotSurface(1.6, 21, -12.5, 12.5));
  for (const z of [-FUEL_GATE, FUEL_GATE]) station.add(driveway(z, 7));
  station.add(box([8, 0.5, 13], white, [8.5, 4.9, 0]));
  station.add(box([8.1, 0.22, 13.1], red, [8.5, 4.75, 0]));
  for (const z of [-4, 4]) {
    station.add(box([0.35, 4.7, 0.35], white, [8.5, 2.35, z]));
    station.add(box([1, 0.2, 3], material('#c9ced6'), [8.5, 0.25, z]));
    station.add(...makePump(8.5, z - 0.9, red), ...makePump(8.5, z + 0.9, red));
  }
  const glass = material('#31475a', { roughness: 0.15, metalness: 0.3 });
  station.add(box([5, 3.4, 9], white, [17.5, 1.7, 0]));
  station.add(box([0.1, 1.9, 7], glass, [14.96, 1.5, 0], false));
  station.add(makeTotem());
  return station;
}

function makePump(x: number, z: number, red: THREE.Material) {
  const screen = material('#16181c', { emissive: '#3ad07a', emissiveIntensity: 0.25 });
  return [
    box([0.55, 1.5, 0.75], red, [x, 1, z]),
    box([0.57, 0.4, 0.5], screen, [x, 1.35, z], false),
  ];
}

// Үнийн самбар: замаас харагдах өндөр багана
function makeTotem() {
  const map = canvasTexture(128, (ctx, size) => {
    ctx.fillStyle = '#d7263d';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ШТС', size / 2, 46);
    ctx.font = 'bold 22px Arial, sans-serif';
    ctx.fillText('АИ-92', size / 2, 80);
    ctx.fillText('ДТ', size / 2, 108);
  });
  const totem = new THREE.Group();
  totem.add(box([0.25, 4.6, 0.25], material('#59606b'), [2.4, 2.3, 0]));
  totem.add(box([2, 2, 0.3], material('#ffffff', { map }), [2.6, 4.6, 0]));
  return totem;
}
