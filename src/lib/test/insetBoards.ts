import type { ActorDef, CameraDef, Face, PathStep, Scene, SignBoard } from '@/lib/questions/types';

const boardKey = ({ type, below }: SignBoard) => `${type}/${below ?? ''}`;
const pointOf = (step: PathStep) => ('to' in step ? step.to : step);

/** The face of the signs meant for the driver whose eyes the camera uses; null for an outside view. */
function faceForDriver(camera?: CameraDef, actors: ActorDef[] = []): Face | null {
  if (!camera || !('driver' in camera)) return null;
  const path = actors.find((actor) => actor.id === camera.driver)?.path ?? [];
  if (path.length < 2) return null;
  const [from, to] = [pointOf(path[0]), pointOf(path[1])];
  const [dx, dz] = [to[0] - from[0], to[1] - from[1]];
  if (Math.abs(dx) > Math.abs(dz)) return dx > 0 ? 'west' : 'east';
  return dz > 0 ? 'north' : 'south'; // driving north (−z), the driver reads the south faces
}

/**
 * Signs to repeat as flat pictures over the street scene. When the arms of a junction carry different
 * signs, where each one stands is part of the question: a driver's view repeats only the driver's
 * own signs, an outside view repeats nothing.
 */
export function insetBoards({ signs = [], camera, actors }: Partial<Scene>): SignBoard[] {
  const uniqueBoards = (from: SignBoard[]) => [
    ...new Map(from.map((sign) => [boardKey(sign), sign])).values(),
  ];
  const boards = uniqueBoards(signs);
  const faces = new Set(signs.map((sign) => sign.face));
  if (boards.length <= 1 || faces.size <= 1) return boards;
  const face = faceForDriver(camera, actors);
  return uniqueBoards(signs.filter((sign) => sign.face === face));
}
