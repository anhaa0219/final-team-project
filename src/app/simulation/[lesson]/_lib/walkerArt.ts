// Pedestrian-light figures (red standing person, green walking person) on canvas.
type Draw = (ctx: CanvasRenderingContext2D, size: number) => void;

function figure(ctx: CanvasRenderingContext2D, size: number, walking: boolean) {
  const s = size / 100;
  ctx.beginPath();
  ctx.arc(50 * s, 18 * s, 8 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 9 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(50 * s, 30 * s);
  ctx.lineTo(50 * s, 60 * s);
  if (walking) {
    ctx.moveTo(50 * s, 60 * s);
    ctx.lineTo(36 * s, 88 * s);
    ctx.moveTo(50 * s, 60 * s);
    ctx.lineTo(64 * s, 86 * s);
    ctx.moveTo(50 * s, 36 * s);
    ctx.lineTo(34 * s, 54 * s);
    ctx.moveTo(50 * s, 36 * s);
    ctx.lineTo(66 * s, 50 * s);
  } else {
    ctx.moveTo(44 * s, 60 * s);
    ctx.lineTo(44 * s, 90 * s);
    ctx.moveTo(56 * s, 60 * s);
    ctx.lineTo(56 * s, 90 * s);
    ctx.moveTo(40 * s, 34 * s);
    ctx.lineTo(40 * s, 60 * s);
    ctx.moveTo(60 * s, 34 * s);
    ctx.lineTo(60 * s, 60 * s);
  }
  ctx.strokeStyle = ctx.fillStyle;
  ctx.stroke();
}

export const drawStanding: Draw = (ctx, size) => {
  ctx.fillStyle = '#060606';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#ff2a1a';
  figure(ctx, size, false);
};

export const drawWalking: Draw = (ctx, size) => {
  ctx.fillStyle = '#060606';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#22ff66';
  figure(ctx, size, true);
};
