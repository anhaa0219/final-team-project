import { box, material } from '@/lib/scene/box';
import { noiseTexture } from '@/lib/scene/textures';

/** Asphalt of a lot beside the road, measured from the kerb (x = 0); `z0`–`z1` along the road. */
export function lotSurface(x0: number, x1: number, z0: number, z1: number, top = 0.17) {
  const map = noiseTexture('#565c66', 0.16, [(x1 - x0) / 6, (z1 - z0) / 6]);
  return box(
    [x1 - x0, top, z1 - z0],
    material('#ffffff', { map }),
    [(x0 + x1) / 2, top / 2, (z0 + z1) / 2],
    false,
  );
}

/** The way in or out of a lot: asphalt laid over the footway, centred on z. */
export function driveway(z: number, width = 6) {
  return lotSurface(-0.05, 1.7, z - width / 2, z + width / 2, 0.175);
}
