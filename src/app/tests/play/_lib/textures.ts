import * as THREE from 'three';

type Draw = (ctx: CanvasRenderingContext2D, size: number) => void;

export function canvasTexture(size: number, draw: Draw, repeat: [number, number] = [1, 1]) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) draw(ctx, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat[0], repeat[1]);
  texture.anisotropy = 4;
  return texture;
}

// Асфальт, зүлэг, хавтанцар зэрэг жигд бус гадаргуу
export function noiseTexture(base: string, spread: number, repeat: [number, number]) {
  return canvasTexture(
    128,
    (ctx, size) => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, size, size);
      for (let i = 0; i < 1800; i++) {
        const shade = Math.random() < 0.5 ? 0 : 255;
        ctx.fillStyle = `rgba(${shade},${shade},${shade},${Math.random() * spread})`;
        ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
      }
    },
    repeat,
  );
}

export function pavingTexture(repeat: [number, number]) {
  return canvasTexture(
    128,
    (ctx, size) => {
      ctx.fillStyle = '#c9b6a4';
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = 'rgba(90,70,60,.35)';
      ctx.lineWidth = 2;
      for (let p = 0; p <= size; p += 32) {
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, size);
        ctx.moveTo(0, p);
        ctx.lineTo(size, p);
        ctx.stroke();
      }
    },
    repeat,
  );
}

// Байшингийн нүүр: давхар бүрт цонхны эгнээ
export function facadeTexture(wall: string) {
  return canvasTexture(256, (ctx, size) => {
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, size, size);
    const cell = size / 4;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        ctx.fillStyle = '#3d4f63';
        ctx.fillRect(col * cell + 14, row * cell + 16, cell - 28, cell - 30);
        ctx.fillStyle = 'rgba(255,255,255,.25)';
        ctx.fillRect(col * cell + 14, row * cell + 16, cell - 28, 6);
        ctx.fillStyle = 'rgba(0,0,0,.15)';
        ctx.fillRect(col * cell + 10, row * cell + cell - 14, cell - 20, 4);
      }
    }
  });
}
