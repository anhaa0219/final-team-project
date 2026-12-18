// What each quality tier draws. Low and medium trade distance and detail for less heat; high
// keeps the full look. Measured on lesson 2 (phone emulation, main pass): a 1500 m view drew
// 328 meshes, 400 m drew 232 and 250 m drew 185; fog hides where the view stops.

export type RenderTier = {
  viewM: number | null; // camera range and fog end; null = the scene's own
  maxFps: number; // frame cap on phones; computers draw at the screen's rate
  mirrorHz: number | null; // mirror pictures per second, one mirror at a time; null = every frame, 0 = off
  mirrorScale: number; // mirror picture size, 1 = full
  anisotropy: number; // most texture sharpening at grazing angles
  dpr: number; // phones; computers use DESKTOP_DPR
};

// Phones draw 60 fps at most: a 90/120 Hz phone drawing every refresh (and a mirror) only heats
// up. Phone dpr 1 / 1.5 / 2 (was 0.75 / 1 / 1.25, a third of a 3x screen's pixels: blurry): 2 is
// as sharp as phone 3D usually goes, and low stays at 1 so weak phones keep cool.
export const RENDER_TIERS: RenderTier[] = [
  { viewM: 250, maxFps: 30, mirrorHz: 15, mirrorScale: 0.5, anisotropy: 2, dpr: 1 },
  { viewM: 400, maxFps: 60, mirrorHz: 30, mirrorScale: 0.75, anisotropy: 4, dpr: 1.5 },
  { viewM: null, maxFps: 60, mirrorHz: null, mirrorScale: 1, anisotropy: 8, dpr: 2 },
];

// The mirror sizes above suit a laptop canvas (~750 px tall at dpr 1: about 2 picture pixels per
// screen pixel of glass). A sideways phone is ~360 px tall at a dpr that grows with the tier as
// mirrorScale does, so half the size still gives about 1, for a quarter of the pixels.
const PHONE_TIERS: RenderTier[] = RENDER_TIERS.map((tier) => ({
  ...tier,
  mirrorScale: tier.mirrorScale / 2,
}));

export const DESKTOP_DPR = [0.5, 0.75, 1];

// Behind the briefing and result cards the road only needs a slow refresh.
export const IDLE_FPS = 5;

/** The tier for a quality level (0 low … 2 high), clamped; phones get smaller mirror pictures. */
export function renderTier(quality: number, isMobile = false): RenderTier {
  const tiers = isMobile ? PHONE_TIERS : RENDER_TIERS;
  return tiers[Math.max(0, Math.min(tiers.length - 1, Math.round(quality)))];
}

// After two steps down the device has shown it can't hold the tier above: no more steps up, so
// the picture stops flipping between tiers. A smooth device only ever steps up.
const MAX_DECLINES = 2;

export type AutoQuality = { level: number; declines: number };

/** The auto quality after the frame-rate monitor asks for a step up (+1) or down (-1). */
export function stepQuality({ level, declines }: AutoQuality, step: 1 | -1): AutoQuality {
  if (step > 0 && declines >= MAX_DECLINES) return { level, declines };
  const next = Math.max(0, Math.min(RENDER_TIERS.length - 1, level + step));
  return { level: next, declines: next < level ? declines + 1 : declines };
}

/** The quality monitor's [slow below, smooth from] in fps. */
export function fpsBounds(maxFps: number | null): [number, number] {
  if (maxFps === null) return [40, 58];
  // Under a cap, holding the cap is smooth; slow starts at 70 % of it, like the uncapped 40.
  return [maxFps * 0.7, maxFps - 1];
}

/**
 * Frame cap: is a frame due `elapsedMs` after the last one? A refresh is skipped only when the
 * next one still keeps the cap: a 120 Hz screen draws every other refresh (60 fps), while a 90 Hz
 * screen draws every refresh. Waiting for the full 1/fps would drop it to every other (45 fps).
 */
export function isFrameDue(elapsedMs: number, fps: number): boolean {
  return elapsedMs >= (1000 / fps) * 0.6;
}
