// What each quality tier draws. Low and medium trade distance and detail for less heat; high
// keeps the full look. Measured on lesson 2 (phone emulation, main pass): a 1500 m view drew
// 328 meshes, 400 m drew 232 and 250 m drew 185; fog hides where the view stops.

export type RenderTier = {
  viewM: number | null; // camera range and fog end; null = the scene's own
  maxFps: number | null; // frame cap on phones; null = the screen's rate
  mirrorHz: number | null; // mirror pictures per second, one mirror at a time; null = every frame, 0 = off
  mirrorScale: number; // mirror picture size, 1 = full
  anisotropy: number; // most texture sharpening at grazing angles
  dpr: number; // phones; computers use DESKTOP_DPR
};

export const RENDER_TIERS: RenderTier[] = [
  { viewM: 250, maxFps: 30, mirrorHz: 15, mirrorScale: 0.5, anisotropy: 2, dpr: 0.75 },
  { viewM: 400, maxFps: null, mirrorHz: 30, mirrorScale: 0.75, anisotropy: 4, dpr: 1 },
  { viewM: null, maxFps: null, mirrorHz: null, mirrorScale: 1, anisotropy: 8, dpr: 1.25 },
];

export const DESKTOP_DPR = [0.5, 0.75, 1];

// Behind the briefing and result cards the road only needs a slow refresh.
export const IDLE_FPS = 5;

/** The tier for a quality level (0 low … 2 high), clamped. */
export function renderTier(quality: number): RenderTier {
  return RENDER_TIERS[Math.max(0, Math.min(RENDER_TIERS.length - 1, Math.round(quality)))];
}
