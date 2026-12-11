// The face of an advance direction board (blue, white frame, one arrow + place name per way out).
import type { Turn } from '@/lib/simLevels/types';
import type { BoardExit } from './map/directionBoards';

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
