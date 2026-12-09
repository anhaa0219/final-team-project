// Game-style UI tokens: black surfaces, Жолооч yellow → orange accents, glowing outlines.
// No backdrop-blur on purpose: blurring a live WebGL canvas every frame costs a lot of FPS.
export const PANEL = 'rounded-3xl border border-brand/35 bg-ink/80';
export const PANEL_HOVER = 'transition hover:border-brand/80 hover:bg-black/75';
export const ACCENT_GRADIENT = 'bg-gradient-to-r from-brand to-brand-hot';
export const GRADIENT_TEXT =
  'bg-gradient-to-r from-brand to-brand-hot bg-clip-text text-transparent';
export const PRIMARY_BUTTON = `brand-shine rounded-full ${ACCENT_GRADIENT} px-6 py-3 sm:px-7 font-semibold text-black shadow-[0_0_24px_rgba(255,196,0,0.35)] transition hover:brightness-110`;
export const OUTLINE_BUTTON =
  'rounded-full border border-brand/70 px-6 py-3 sm:px-7 text-brand transition hover:bg-brand/10 hover:text-white';
