// Faces of the blue boards: the advance direction board (one arrow + place name per way out), the
// lane board (5.10.а) and the river name plate (5.35).
import type { Turn } from '@/lib/simLevels/types';
import type { BoardExit } from './map/directionBoards';
import { arrowArt } from './arrowArt';

export const BOARD_PX = { width: 512, height: 320 };

const ARROW: Record<Turn, string> = { left: '←', straight: '↑', right: '→' };
const FRAME_PX = 14;
const NAME_X = 130;

export function drawBoard(ctx: CanvasRenderingContext2D, exits: BoardExit[]) {
  const { width, height } = BOARD_PX;
  ctx.fillStyle = '#1f5fbf';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 8;
  ctx.strokeRect(FRAME_PX, FRAME_PX, width - FRAME_PX * 2, height - FRAME_PX * 2);
  const rowHeight = (height - FRAME_PX * 4) / Math.max(exits.length, 1);
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';
  exits.forEach((exit, i) => {
    const y = FRAME_PX * 2 + rowHeight * (i + 0.5);
    ctx.font = 'bold 72px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ARROW[exit.turn], 78, y);
    ctx.font = 'bold 42px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(exit.name, NAME_X, y, width - NAME_X - FRAME_PX * 2);
  });
}

const BLUE = '#1f5fbf';
const LANE_PX = 128;

/** Canvas size of a lane board (5.10.а) with this many lanes. */
export function laneBoardPx(lanes: number) {
  return { width: LANE_PX * lanes + FRAME_PX * 4, height: 256 };
}

function frame(ctx: CanvasRenderingContext2D, width: number, height: number, line: number) {
  ctx.fillStyle = BLUE;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = line;
  ctx.strokeRect(FRAME_PX, FRAME_PX, width - FRAME_PX * 2, height - FRAME_PX * 2);
}

/** "Эгнээнээс явах хөдөлгөөний чиг": a white arrow per lane, left to right, dashed lines between. */
export function drawLaneBoard(ctx: CanvasRenderingContext2D, lanes: Turn[][]) {
  const { width, height } = laneBoardPx(lanes.length);
  frame(ctx, width, height, 8);
  const left = FRAME_PX * 2;
  const arrowPx = 150;
  lanes.forEach((turns, i) => {
    const arrow = document.createElement('canvas');
    arrow.width = arrow.height = arrowPx;
    const arrowCtx = arrow.getContext('2d');
    if (arrowCtx) arrowArt(turns)(arrowCtx, arrowPx);
    const x = left + LANE_PX * i + (LANE_PX - arrowPx) / 2;
    ctx.drawImage(arrow, x, (height - arrowPx) / 2);
  });
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.setLineDash([18, 14]);
  for (let i = 1; i < lanes.length; i++) {
    const x = left + LANE_PX * i;
    ctx.beginPath();
    ctx.moveTo(x, FRAME_PX * 2);
    ctx.lineTo(x, height - FRAME_PX * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

export const NAME_PLATE_PX = { width: 512, height: 160 };

/** "Объектын нэр": the river's name in white on a blue plate. */
export function drawNamePlate(ctx: CanvasRenderingContext2D, name: string) {
  const { width, height } = NAME_PLATE_PX;
  frame(ctx, width, height, 6);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 72px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, width / 2, height / 2 + 4, width - FRAME_PX * 6);
}
