// The light a car's "laser lens" headlights throw, as pictures a spotlight projects: a sharp
// horizontal cut-off that steps up on the right (so the kerb is lit further than the oncoming
// lane), the hottest light just under it, and the blue fringe such a lens leaves on the edge.
import {
  CanvasTexture,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  SRGBColorSpace,
  type Texture,
} from 'three';

export type Beam = 'low' | 'high';

/** Half the cone of the spotlight that projects a beam; the picture is drawn for this angle. */
export const BEAM_ANGLE = 0.8;
export const LAMP = { x: 0.66, y: 0.7, z: -2.3 }; // each headlight, from the middle of the car

const SIZE_PX = 1024;
const REACH = Math.tan(BEAM_ANGLE); // the picture's edge, in metres to the side per metre ahead
const BRIGHTEST = 3.6; // values are stored as a share of this

// All below in metres per metre ahead: −0.014 meets the road 50 m in front of a lamp 0.7 m up.
const CUT = { left: -0.014, right: -0.003, soft: 0.005, fringe: 0.03 };
const FALL = 0.025; // the light under the edge halves this far down
const STRAY = 0.035; // what still leaks over the edge, enough to read signs by

type Rgb = [number, number, number];
export const WHITE: Rgb = [0.93, 0.97, 1];
export const BLUE: Rgb = [0.04, 0.3, 1];

const LENS_BLUE = '80,150,255'; // the glow of the lens itself

const bell = (value: number, width: number) => Math.exp(-((value / width) ** 2));

export function smooth(value: number, end: number): number {
  const t = Math.max(0, Math.min(1, value / end));
  return t * t * (3 - 2 * t);
}

/** Light towards `right` / `up`: how much, and how blue (0 … 1). */
export function beamAt(beam: Beam, right: number, up: number): { light: number; blue: number } {
  const cut = right < 0 ? CUT.left : Math.min(CUT.right, CUT.left + right);
  const below = cut - up;
  const lit = smooth(below, CUT.soft) / (1 + (Math.max(0, below) / FALL) ** 1.45);
  const spread = 0.7 * bell(right, 0.4) + 0.3 * bell(right, 0.9) + 0.8 * bell(right, 0.13);
  const stray =
    below < CUT.soft ? STRAY * Math.exp(Math.min(0, below) / 0.25) * bell(right, 0.7) : 0;
  // The blue hugs the edge from above, where it is dim enough not to wash out to white.
  const fringe = Math.exp(Math.min(0, below) / CUT.fringe) * (1 - smooth(below, CUT.soft));
  const low = (lit + 0.16 * fringe) * spread + stray * (1 - smooth(below, CUT.soft));
  if (beam === 'low') return { light: low, blue: fringe };
  const spot = 1.9 * bell(right, 0.1) * bell(up - 0.004, 0.045);
  const flood = 0.45 * bell(right, 0.35) * bell(up, 0.13);
  return { light: low + spot + flood, blue: 0.15 };
}

const toSrgb = (linear: number) =>
  linear <= 0.0031308 ? linear * 12.92 : 1.055 * linear ** (1 / 2.4) - 0.055;

function paint(beam: Beam): Texture {
  const data = new Uint8Array(SIZE_PX * SIZE_PX * 4);
  for (let row = 0; row < SIZE_PX; row++) {
    const up = ((2 * (row + 0.5)) / SIZE_PX - 1) * REACH;
    for (let column = 0; column < SIZE_PX; column++) {
      const right = ((2 * (column + 0.5)) / SIZE_PX - 1) * REACH;
      const { light, blue } = beamAt(beam, right, up);
      const at = (row * SIZE_PX + column) * 4;
      for (let i = 0; i < 3; i++) {
        const tint = WHITE[i] + (BLUE[i] - WHITE[i]) * blue;
        data[at + i] = 255 * toSrgb(Math.min(1, (light * tint) / BRIGHTEST));
      }
      data[at + 3] = 255;
    }
  }
  const texture = new DataTexture(data, SIZE_PX, SIZE_PX);
  texture.colorSpace = SRGBColorSpace;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

const painted: Partial<Record<Beam, Texture>> = {};

/** The picture of a beam, drawn once and shared by every lamp. */
export function beamTexture(beam: Beam): Texture {
  return (painted[beam] ??= paint(beam));
}

/** The light a spotlight needs so its picture comes out as `beamAt` says, `strength` at 1. */
export const beamIntensity = (strength: number) => strength * BRIGHTEST;

/** The glow round a lit lamp: white in the middle, blue outwards. */
export function glowTexture(): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const context = canvas.getContext('2d');
  if (context) {
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.25, `rgba(${LENS_BLUE},0.6)`);
    gradient.addColorStop(1, `rgba(${LENS_BLUE},0)`);
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
  }
  return new CanvasTexture(canvas);
}
