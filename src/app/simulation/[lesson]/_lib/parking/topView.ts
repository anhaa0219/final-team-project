// Draws the parking display: the car from above, as a 360° camera shows it. The car stays in the
// middle facing up and everything else turns around it. Canvas only, no React.
import type { ParkingLot, ParkingTask, Pose, Spot } from '@/lib/simLevels/parking/types';
import { LANE_WIDTH } from '../map/geometry';
import type { PaintedLine } from './bayLines';
import { BANNED_PAINTS, SOLID_PAINTS } from './paints';
import { CAR_SIZE, taskBays } from './parkingCheck';

export type CarShape = Pose & { paint: string };
export type TopViewScene = {
  lot: ParkingLot;
  lines: PaintedLine[];
  parked: CarShape[];
  moving: CarShape[]; // traffic near the car park
  people: Spot[];
  task: ParkingTask;
  player: Pose;
  wheelAngle: number; // radians, right positive
  isReversing: boolean;
  isParked: boolean;
};

export const VIEW_M = { width: 13, height: 16 }; // the piece of ground shown
export const GROUND = '#30343b';
const STREET_HALF_LENGTH_M = 100;
const WHEELBASE_M = 2.6;
const PATH = { lengthM: 5, steps: 20, markEveryM: 1.5 };
const COLORS = {
  asphalt: '#4d535d',
  line: '#f4f4f0',
  target: '#22ff66',
  player: '#ffc400',
  glass: '#12161c',
  path: '#ffd84d',
  person: '#ff7a1a',
};

/** Draws the whole picture into `ctx`, `scale` canvas pixels to the metre. */
export function drawTopView(ctx: CanvasRenderingContext2D, scene: TopViewScene, scale: number) {
  const { width, height } = ctx.canvas;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = GROUND;
  ctx.fillRect(0, 0, width, height);
  // From here on we draw in world metres: x right, z down.
  ctx.translate(width / 2, height / 2);
  ctx.scale(scale, scale);
  ctx.rotate(-scene.player.heading);
  ctx.translate(-scene.player.x, -scene.player.z);
  drawGround(ctx, scene);
  for (const car of [...scene.parked, ...scene.moving]) drawCar(ctx, car);
  for (const { x, z } of scene.people) drawPerson(ctx, x, z);
  at(ctx, scene.player, () => drawPath(ctx, scene));
  drawCar(ctx, { ...scene.player, paint: scene.isParked ? COLORS.target : COLORS.player });
}

/** Runs `draw` with the origin at `pose`, its front towards −y. */
function at(ctx: CanvasRenderingContext2D, { x, z, heading }: Pose, draw: () => void) {
  ctx.save();
  ctx.translate(x, z);
  ctx.rotate(heading);
  draw();
  ctx.restore();
}

function drawGround(ctx: CanvasRenderingContext2D, scene: TopViewScene) {
  const { lot, lines } = scene;
  ctx.fillStyle = COLORS.asphalt;
  ctx.fillRect(-LANE_WIDTH, -STREET_HALF_LENGTH_M, LANE_WIDTH * 2, STREET_HALF_LENGTH_M * 2);
  for (const { minX, maxX, minZ, maxZ } of lot.asphalt)
    ctx.fillRect(minX, minZ, maxX - minX, maxZ - minZ);
  for (const { bay, look } of lot.banned ?? []) {
    const { width, length } = lot.bays[bay];
    ctx.fillStyle = BANNED_PAINTS[look];
    at(ctx, lot.bays[bay], () => ctx.fillRect(-width / 2, -length / 2, width, length));
  }
  ctx.fillStyle = COLORS.line;
  for (let z = -STREET_HALF_LENGTH_M; z < STREET_HALF_LENGTH_M; z += 4)
    ctx.fillRect(-0.07, z, 0.14, 2);
  for (const line of lines)
    at(ctx, line, () => ctx.fillRect(-line.width / 2, -line.length / 2, line.width, line.length));
  drawTargets(ctx, scene);
  for (const { minX, maxX, minZ, maxZ, kind, paint } of lot.solids ?? []) {
    ctx.fillStyle = paint ?? SOLID_PAINTS[kind];
    ctx.fillRect(minX, minZ, maxX - minX, maxZ - minZ);
  }
}

/** The green places the task may end in; a space the driver has to find shows once it is found. */
function drawTargets(ctx: CanvasRenderingContext2D, { task, isParked }: TopViewScene) {
  if (task.kind === 'park' && task.isHidden && !isParked) return;
  for (const bay of taskBays(task)) {
    at(ctx, bay, () => {
      ctx.globalAlpha = isParked ? 0.6 : 0.32;
      ctx.fillStyle = COLORS.target;
      ctx.fillRect(-bay.width / 2, -bay.length / 2, bay.width, bay.length);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = COLORS.target;
      ctx.lineWidth = 0.16;
      ctx.strokeRect(-bay.width / 2, -bay.length / 2, bay.width, bay.length);
    });
  }
}

function drawPerson(ctx: CanvasRenderingContext2D, x: number, z: number) {
  ctx.beginPath();
  ctx.arc(x, z, 0.38, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.person;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 0.1;
  ctx.stroke();
}

function drawCar(ctx: CanvasRenderingContext2D, car: CarShape) {
  const { halfWidth: w, halfLength: l } = CAR_SIZE;
  at(ctx, car, () => {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)'; // soft shadow
    ctx.beginPath();
    ctx.roundRect(-w + 0.08, -l + 0.12, w * 2, l * 2, 0.5);
    ctx.fill();
    ctx.fillStyle = car.paint;
    ctx.beginPath();
    ctx.roundRect(-w, -l, w * 2, l * 2, [0.65, 0.65, 0.45, 0.45]);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.lineWidth = 0.05;
    ctx.stroke();
    ctx.fillStyle = COLORS.glass;
    ctx.beginPath(); // windscreen, wider at the bonnet
    ctx.moveTo(-w + 0.2, -0.95);
    ctx.quadraticCurveTo(0, -1.25, w - 0.2, -0.95);
    ctx.lineTo(w - 0.32, -0.35);
    ctx.lineTo(-w + 0.32, -0.35);
    ctx.fill();
    ctx.beginPath(); // rear window
    ctx.roundRect(-w + 0.3, 1.1, w * 2 - 0.6, 0.45, 0.12);
    ctx.fill();
    ctx.fillStyle = '#fff6d0';
    ctx.fillRect(-w + 0.14, -l + 0.06, 0.4, 0.14);
    ctx.fillRect(w - 0.54, -l + 0.06, 0.4, 0.14);
    ctx.fillStyle = '#e0362b';
    ctx.fillRect(-w + 0.14, l - 0.18, 0.4, 0.12);
    ctx.fillRect(w - 0.54, l - 0.18, 0.4, 0.12);
  });
}

/** Where the two sides of the car will pass with the wheels as they are, in the car's frame. */
export function predictedPath(wheelAngle: number, isReversing: boolean): Spot[][] {
  const way = isReversing ? -1 : 1;
  const bend = Math.tan(wheelAngle) / WHEELBASE_M; // turn per metre
  const tip = way * CAR_SIZE.halfLength;
  return [-CAR_SIZE.halfWidth, CAR_SIZE.halfWidth].map((side) =>
    Array.from({ length: PATH.steps + 1 }, (_, i) => {
      const turn = bend * way * ((PATH.lengthM * i) / PATH.steps);
      // the middle of the rear axle drives an arc; the corner rides along with it
      const rear = WHEELBASE_M / 2;
      const arc = Math.abs(bend) < 1e-4 ? null : 1 / bend;
      const moved = way * ((PATH.lengthM * i) / PATH.steps);
      const axle = arc
        ? { x: arc * (1 - Math.cos(turn)), z: rear - arc * Math.sin(turn) }
        : { x: 0, z: rear - moved };
      const ahead = tip + rear;
      return {
        x: axle.x + Math.sin(turn) * ahead + Math.cos(turn) * side,
        z: axle.z - Math.cos(turn) * ahead + Math.sin(turn) * side,
      };
    }),
  );
}

function drawPath(ctx: CanvasRenderingContext2D, { wheelAngle, isReversing }: TopViewScene) {
  const [left, right] = predictedPath(wheelAngle, isReversing);
  ctx.strokeStyle = COLORS.path;
  ctx.lineWidth = 0.12;
  ctx.lineCap = 'round';
  ctx.setLineDash([]);
  for (const side of [left, right]) {
    ctx.beginPath();
    side.forEach(({ x, z }, i) => (i ? ctx.lineTo(x, z) : ctx.moveTo(x, z)));
    ctx.stroke();
  }
  // rungs across the path, like a reversing camera's distance lines
  const every = Math.round((PATH.markEveryM / PATH.lengthM) * PATH.steps);
  ctx.lineWidth = 0.08;
  for (let i = every; i <= PATH.steps; i += every) {
    ctx.beginPath();
    ctx.moveTo(left[i].x, left[i].z);
    ctx.lineTo(right[i].x, right[i].z);
    ctx.stroke();
  }
}
