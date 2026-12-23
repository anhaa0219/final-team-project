import * as THREE from 'three';
import { box, material } from '@/lib/scene/box';
import { driveway, lotSurface } from '@/lib/scene/roadside/driveway';
import { canvasTexture, facadeTexture } from '@/lib/scene/textures';

// Байшингийн нэр: замаас уншигдах самбар
function nameBoard(text: string, color: string, width: number) {
  const map = canvasTexture(512, (ctx, size) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 92px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.scale(1, width / 1.1 / 1.6);
    ctx.fillText(text, 0, 0, size - 30);
    ctx.restore();
  });
  const plain = material(color);
  const face = material('#ffffff', { map });
  // −x тал нь зам руу харна
  return box([0.2, 1.1, width], [plain, face, plain, plain, plain, plain]);
}

function house(x: number, depth: number, along: number, floors: number, wall: string) {
  const height = floors * 3.2;
  const map = facadeTexture(wall);
  map.repeat.set(Math.max(1, Math.round(along / 7)), floors / 2);
  const side = material('#ffffff', { map });
  const roof = material('#55585e');
  return box([depth, height, along], [side, side, roof, roof, side, side], [x, height / 2, 0]);
}

/** A shop with its own car park; the way in is in the middle. */
export function makeShop() {
  const shop = new THREE.Group();
  const glass = material('#31475a', { roughness: 0.15, metalness: 0.3 });
  const line = material('#f4f4f4');
  const board = nameBoard('ДЭЛГҮҮР', '#1c7c54', 9);
  board.position.set(11.8, 4, 0);
  shop.add(lotSurface(1.6, 12, -9.5, 9.5), driveway(0, 7));
  shop.add(box([7, 5, 16], material('#efe7da'), [15.5, 2.5, 0]), board);
  shop.add(box([0.1, 2.4, 13], glass, [11.96, 1.5, 0], false));
  for (const z of [-9, -6.4, 6.4, 9]) shop.add(box([4.6, 0.01, 0.12], line, [9, 0.18, z], false));
  return shop;
}

/** A school behind a fence. */
export function makeSchool() {
  const school = new THREE.Group();
  const board = nameBoard('СУРГУУЛЬ', '#1f5fa8', 9);
  board.position.set(10.8, 7.2, 0);
  school.add(house(15.5, 9, 24, 3, '#f0d9a8'), board);
  school.add(box([0.4, 2.8, 3], material('#5b4231'), [10.9, 1.4, 0]));
  const fence = material('#2f6f4f');
  for (const side of [-1, 1]) {
    for (let z = 2.5; z <= 13.5; z += 1) {
      school.add(box([0.06, 1.3, 0.06], fence, [3.2, 0.65, side * z]));
    }
    school.add(box([0.05, 0.08, 11], fence, [3.2, 1.2, side * 8]));
    school.add(box([0.05, 0.08, 11], fence, [3.2, 0.5, side * 8]));
  }
  return school;
}

/** A gap between two houses that leads into their yard. */
export function makeYard() {
  const yard = new THREE.Group();
  const wall = material('#c9b79d');
  yard.add(driveway(0, 6), lotSurface(1.6, 23, -3, 3));
  for (const side of [-1, 1]) {
    yard.add(box([0.4, 2, 2.2], wall, [4.4, 1, side * 4.2]));
    yard.add(box([0.6, 2.5, 0.6], material('#8d7b62'), [4.4, 1.25, side * 3.2]));
  }
  return yard;
}
