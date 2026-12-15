// Тэмдгийн зургийг гараар зурна: emoji-г нэг өнгөөр будахад дэвсгэртэй emoji (🚸, 🛣, 🚦, ⬆) бөөгнөрөл
// болдог. Хэлбэр нь MNS 4597:2014-ийн зурагтай ойролцоо (128×128 canvas).
import type { SignType } from '@/lib/questions/types';

const RED = '#c8102e';
const BLUE = '#1f5fbf';
const GREEN = '#0b7a3b';
const INK = '#111';

type Draw = (ctx: CanvasRenderingContext2D) => void;

function square(ctx: CanvasRenderingContext2D, fill: string) {
  ctx.fillStyle = '#fff';
  ctx.fillRect(4, 4, 120, 120);
  ctx.fillStyle = fill;
  ctx.fillRect(9, 9, 110, 110);
}

function triangle(ctx: CanvasRenderingContext2D, top: number, bottom: number, half: number) {
  ctx.beginPath();
  ctx.moveTo(64, top);
  ctx.lineTo(64 + half, bottom);
  ctx.lineTo(64 - half, bottom);
  ctx.closePath();
  ctx.fill();
}

/** A walking figure; (x, y) is the centre of the head, `s` the scale, `run` spreads the stride. */
function figure(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  run = 1,
  ink = INK,
) {
  ctx.fillStyle = ctx.strokeStyle = ink;
  ctx.lineWidth = 6 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y, 6 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 1 * s, y + 9 * s);
  ctx.lineTo(x - 4 * s, y + 26 * s);
  ctx.lineTo(x - (4 + 11 * run) * s, y + 40 * s);
  ctx.moveTo(x - 4 * s, y + 26 * s);
  ctx.lineTo(x + (2 + 9 * run) * s, y + 40 * s);
  ctx.moveTo(x - 2 * s, y + 13 * s);
  ctx.lineTo(x - (6 + 8 * run) * s, y + 23 * s);
  ctx.moveTo(x - 2 * s, y + 13 * s);
  ctx.lineTo(x + (4 + 8 * run) * s, y + 21 * s);
  ctx.stroke();
}

// 5.19 «Явган хүний гарц»: цэнхэр дөрвөлжин, цагаан гурвалжин, zebra дээр алхаж буй хүн
const crosswalk: Draw = (ctx) => {
  square(ctx, BLUE);
  ctx.fillStyle = '#fff';
  triangle(ctx, 16, 108, 52);
  ctx.fillStyle = INK;
  for (let i = 0; i < 5; i++) ctx.fillRect(33 + i * 13, 96, 8, 7);
  figure(ctx, 66, 44, 1);
};

// 1.19 «Хүүхэд»: улаан хүрээтэй гурвалжинд гүйж буй хоёр хүүхэд
const children: Draw = (ctx) => {
  ctx.fillStyle = RED;
  triangle(ctx, 4, 116, 60);
  ctx.fillStyle = '#fff';
  triangle(ctx, 26, 104, 42);
  figure(ctx, 54, 54, 0.95, 1.2);
  figure(ctx, 77, 64, 0.72, 1.2);
};

// 5.1 «Тууш зам»: ногоон дөрвөлжинд хоёр урсгалтай зам, дээгүүр нь гүүр (ended — 5.2 «төгсгөл»)
function motorway(ended: boolean): Draw {
  return (ctx) => {
    square(ctx, GREEN);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(18, 119);
    ctx.lineTo(56, 40);
    ctx.lineTo(72, 40);
    ctx.lineTo(110, 119);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = GREEN;
    ctx.beginPath();
    ctx.moveTo(58, 119);
    ctx.lineTo(64, 40);
    ctx.lineTo(70, 119);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(9, 24, 110, 10);
    ctx.fillStyle = GREEN;
    ctx.fillRect(9, 34, 110, 4);
    if (!ended) return;
    ctx.strokeStyle = RED;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(14, 114);
    ctx.lineTo(114, 14);
    ctx.stroke();
  };
}

// 5.21 «Чиглэлийн тээврийн хэрэгслийн буудал»: цэнхэр хавтан, цагаан дөрвөлжинд хар автобус
const busStop: Draw = (ctx) => {
  ctx.fillStyle = BLUE;
  ctx.fillRect(14, 2, 100, 124);
  ctx.fillStyle = '#fff';
  ctx.fillRect(22, 30, 84, 62);
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.roundRect(28, 44, 72, 34, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 4; i++) ctx.fillRect(33 + i * 15, 49, 11, 11);
  ctx.fillStyle = INK;
  for (const x of [42, 86]) {
    ctx.beginPath();
    ctx.arc(x, 80, 7, 0, Math.PI * 2);
    ctx.fill();
  }
};

// 1.7 «Гэрлэн дохионы зохицуулга»: гурвалжинд улаан, шар, ногоон гэрэлтэй дохиолол
const lightsAhead: Draw = (ctx) => {
  ctx.fillStyle = RED;
  triangle(ctx, 4, 116, 60);
  ctx.fillStyle = '#fff';
  triangle(ctx, 26, 104, 42);
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.roundRect(53, 40, 22, 58, 6);
  ctx.fill();
  ['#e0262b', '#f2b705', '#1f9d3a'].forEach((colour, i) => {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(64, 50 + i * 19, 7, 0, Math.PI * 2);
    ctx.fill();
  });
};

// 4.1.а «Чигээрээ явна»: цэнхэр дугуйд цагаан дээш сум
const aheadOnly: Draw = (ctx) => {
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(64, 64, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = BLUE;
  ctx.beginPath();
  ctx.arc(64, 64, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillRect(57, 50, 14, 58);
  ctx.beginPath();
  ctx.moveTo(64, 18);
  ctx.lineTo(88, 54);
  ctx.lineTo(40, 54);
  ctx.closePath();
  ctx.fill();
};

/** A tall panel (5.23–5.26 are 2:3): `edge` round the outside, `fill` inside. */
function tallPanel(ctx: CanvasRenderingContext2D, edge: string, fill: string) {
  ctx.fillStyle = edge;
  ctx.beginPath();
  ctx.roundRect(21, 1, 86, 126, 6);
  ctx.fill();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(25, 5, 78, 118, 4);
  ctx.fill();
}

function slash(ctx: CanvasRenderingContext2D, colour: string, width: number, offset = 0) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(25, 5, 78, 118, 4);
  ctx.clip();
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(25 + offset, 123);
  ctx.lineTo(103 + offset, 5);
  ctx.stroke();
  ctx.restore();
}

// 5.23 «Орон сууцны хороолол»: цэнхэр хавтанд машин, байшин, алхаж буй хүн, бөмбөг тоглож буй хүүхэд
function living(ended: boolean): Draw {
  return (ctx) => {
    tallPanel(ctx, '#fff', BLUE);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.roundRect(31, 24, 34, 11, 3);
    ctx.roundRect(37, 15, 22, 12, 4);
    ctx.fill();
    ctx.fillStyle = BLUE;
    for (const x of [38, 58]) {
      ctx.beginPath();
      ctx.arc(x, 35, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillRect(40, 18, 16, 6);
    ctx.fillStyle = '#fff';
    ctx.fillRect(72, 5, 31, 52);
    ctx.fillStyle = BLUE;
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 3; col++) ctx.fillRect(76 + col * 9, 9 + row * 9, 5, 5);
    }
    figure(ctx, 45, 60, 1.05, 1, '#fff');
    figure(ctx, 84, 86, 0.72, 1.3, '#fff');
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(67, 115, 5, 0, Math.PI * 2);
    ctx.fill();
    if (ended) slash(ctx, RED, 10);
  };
}

// 5.25 «Сургууль орчмын бүс»: цагаан хавтанд бичиг, «Хүүхэд» гурвалжин, үйлчлэх цаг (5.26 — төгсгөл)
function schoolZone(ended: boolean): Draw {
  return (ctx) => {
    const ink = ended ? '#8a8a8a' : INK;
    tallPanel(ctx, INK, '#fff');
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.fillText('СУРГУУЛЬ', 64, 17);
    ctx.font = 'bold 11px Arial, sans-serif';
    ctx.fillText('ОРЧМЫН БҮС', 64, 30);
    ctx.fillStyle = ended ? ink : RED;
    triangle(ctx, 40, 94, 31);
    ctx.fillStyle = '#fff';
    triangle(ctx, 52, 88, 21);
    figure(ctx, 59, 63, 0.5, 1.2, ink);
    figure(ctx, 70, 68, 0.4, 1.2, ink);
    ctx.fillStyle = ink;
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.fillText('7:30-19:00', 64, 110);
    if (!ended) return;
    for (const offset of [-10, 0, 10]) slash(ctx, INK, 3, offset);
  };
}

// 5.3 «Суурин газрын эхлэл» / 5.4 «…төгсгөл»: цагаан хавтанд хотын нэр, төгсгөлд нь улаан зураас
function townPlate(ended: boolean): Draw {
  return (ctx) => {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.roundRect(2, 44, 124, 40, 5);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.roundRect(5, 47, 118, 34, 3);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = 'bold 15px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('УЛААНБААТАР', 64, 65, 108);
    if (!ended) return;
    ctx.strokeStyle = RED;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(8, 78);
    ctx.lineTo(120, 50);
    ctx.stroke();
  };
}

export const SIGN_PICTURES: Partial<Record<SignType, Draw>> = {
  crosswalk,
  children,
  motorway: motorway(false),
  endMotorway: motorway(true),
  busStop,
  lightsAhead,
  aheadOnly,
  living: living(false),
  endLiving: living(true),
  schoolZone: schoolZone(false),
  endSchoolZone: schoolZone(true),
  town: townPlate(false),
  endTown: townPlate(true),
};
