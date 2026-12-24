import type { BannedBay, SolidKind } from '@/lib/simLevels/parking/types';

/** Paints of the parked cars, the colours seen most on the street. */
export const PARKED_PAINTS = [
  '#eef1f2',
  '#20262c',
  '#8d969c',
  '#b03a2e',
  '#f4f4f1',
  '#2f5f8f',
  '#5d6a72',
  '#c9ced1',
];

/** Walls, pillars and the like, in 3D and on the view from above. */
export const SOLID_PAINTS: Record<SolidKind, string> = {
  wall: '#a9a69e',
  pillar: '#a5a299',
  fence: '#4d6b57',
  bin: '#2f6b4f',
  garage: '#a5694f',
  door: '#7a4a32',
};

export const BANNED_PAINTS: Record<BannedBay['look'], string> = {
  disabled: '#1f6fc4',
  hatched: '#e8b923',
};

/** Cars and shirts of the people going by. */
export const PASSER_PAINTS = ['#2e86de', '#d35400', '#e8e6df', '#27ae60'];
