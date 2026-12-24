// The patch of road a car's dipped headlights light up, as a picture to lay flat in front of it.
// Real spotlights (see headBeam.ts) are only for the player's car: one per car in traffic would
// be too slow on phones, so the others carry this picture of the same beam.
import { DataTexture, LinearFilter, SRGBColorSpace, type Texture } from 'three';
import { beamAt, BLUE, LAMP, smooth, WHITE } from './headBeam';

export const PATCH = { width: 14, length: 45 }; // metres, starting at the lamps

const COLUMNS = 128;
const ROWS = 256;
const FULL = 0.06; // the light on the road that is drawn at full strength
const EDGE_M = 3; // fades out this far before the patch ends

/** Light on the road `x` metres right of the car's middle and `ahead` metres before its lamps. */
function roadLight(x: number, ahead: number): number {
  const onRoad = [-LAMP.x, LAMP.x].reduce((sum, lampX) => {
    const { light } = beamAt('low', (x - lampX) / ahead, -LAMP.y / ahead);
    return sum + light * (LAMP.y / Math.hypot(LAMP.y, ahead)); // the road is lit at a slant
  }, 0);
  const fade =
    smooth(PATCH.width / 2 - Math.abs(x), EDGE_M) * smooth(PATCH.length - ahead, 3 * EDGE_M);
  return Math.min(1, onRoad / FULL) * fade;
}

function paint(): Texture {
  const data = new Uint8Array(COLUMNS * ROWS * 4);
  for (let row = 0; row < ROWS; row++) {
    const ahead = ((row + 0.5) / ROWS) * PATCH.length;
    for (let column = 0; column < COLUMNS; column++) {
      const x = ((column + 0.5) / COLUMNS - 0.5) * PATCH.width;
      const light = roadLight(x, ahead);
      const at = (row * COLUMNS + column) * 4;
      for (let i = 0; i < 3; i++) {
        data[at + i] = 255 * (WHITE[i] + (BLUE[i] - WHITE[i]) * 0.5 * (1 - light)); // bluer where dim
      }
      data[at + 3] = 255 * light;
    }
  }
  const texture = new DataTexture(data, COLUMNS, ROWS);
  texture.colorSpace = SRGBColorSpace;
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

let painted: Texture | null = null;

/** The picture, drawn once and shared by every car; its bottom edge is at the lamps. */
export function roadBeamTexture(): Texture {
  return (painted ??= paint());
}
