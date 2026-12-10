// Каталогоор зурахад төвөгтэй хоёр тэмдгийг гараар зурна
// 1.20 «Явган хүний гарц» анхааруулах тэмдэг: улаан хүрээтэй гурвалжин
export function drawPedestrianWarning(ctx: CanvasRenderingContext2D) {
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
export function drawStraightOrRight(ctx: CanvasRenderingContext2D) {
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

// «Гол замын чиглэл» хавтан: нимгэн шугам — бүх зам, бүдүүн — гол зам (arms: 'BL', 'TR' гэх мэт)
const ARMS: Record<string, [number, number]> = {
  B: [64, 92],
  T: [64, 36],
  L: [10, 64],
  R: [118, 64],
};
export function drawMainRoadPlate(ctx: CanvasRenderingContext2D, arms: string) {
  ctx.fillStyle = '#111';
  ctx.fillRect(2, 30, 124, 68);
  ctx.fillStyle = '#fff';
  ctx.fillRect(6, 34, 116, 60);
  ctx.strokeStyle = '#111';
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (const [x, y] of Object.values(ARMS)) {
    ctx.moveTo(64, 64);
    ctx.lineTo(x, y);
  }
  ctx.stroke();
  const [from, to] = [ARMS[arms[0]], ARMS[arms[1]]];
  if (!from || !to) return;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(from[0], from[1]);
  ctx.lineTo(64, 64);
  ctx.lineTo(to[0], to[1]);
  ctx.stroke();
}
