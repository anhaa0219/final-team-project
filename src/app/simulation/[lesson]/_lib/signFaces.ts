// Canvas drawings of the sign faces used in the lessons.

export function drawSpeedLimit(limit: number) {
  return (ctx: CanvasRenderingContext2D, size: number) => {
    const middle = size / 2;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(middle, middle, middle - 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d0021b';
    ctx.lineWidth = size * 0.11;
    ctx.beginPath();
    ctx.arc(middle, middle, middle - size * 0.08, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#111111';
    ctx.font = `bold ${size * 0.42}px Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(limit), middle, middle + size * 0.03);
  };
}

export function drawStop(ctx: CanvasRenderingContext2D, size: number) {
  const middle = size / 2;
  ctx.fillStyle = '#c8102e';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = Math.PI / 8 + (i * Math.PI) / 4;
    ctx.lineTo(middle + Math.cos(angle) * (middle - 4), middle + Math.sin(angle) * (middle - 4));
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${size * 0.26}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('STOP', middle, middle + size * 0.02);
}

export function drawCrossing(ctx: CanvasRenderingContext2D, size: number) {
  ctx.fillStyle = '#1f5fbf';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(size * 0.5, size * 0.1);
  ctx.lineTo(size * 0.92, size * 0.88);
  ctx.lineTo(size * 0.08, size * 0.88);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = size * 0.035;
  ctx.lineCap = 'round';
  const figure: [number, number, number, number][] = [
    [0.5, 0.42, 0.47, 0.62], // body
    [0.47, 0.62, 0.38, 0.78], // back leg
    [0.47, 0.62, 0.58, 0.78], // front leg
    [0.49, 0.47, 0.38, 0.56], // arm
    [0.49, 0.47, 0.6, 0.54], // arm
  ];
  figure.forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1 * size, y1 * size);
    ctx.lineTo(x2 * size, y2 * size);
    ctx.stroke();
  });
  ctx.fillStyle = '#111111';
  ctx.beginPath();
  ctx.arc(size * 0.51, size * 0.35, size * 0.04, 0, Math.PI * 2);
  ctx.fill();
}
