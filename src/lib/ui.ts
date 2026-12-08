// Game-style UI tokens: black surfaces, volt-green → sun-yellow accents, glowing outlines.
// No backdrop-blur on purpose: blurring a live WebGL canvas every frame costs a lot of FPS.
export const PANEL = 'rounded-3xl border border-volt/35 bg-black/65';
export const PANEL_HOVER = 'transition hover:border-volt/80 hover:bg-black/75';
export const ACCENT_GRADIENT = 'bg-gradient-to-r from-volt to-sun';
export const GRADIENT_TEXT = 'bg-gradient-to-r from-volt to-sun bg-clip-text text-transparent';
export const PRIMARY_BUTTON = `rounded-full ${ACCENT_GRADIENT} px-7 py-3 font-semibold text-black shadow-[0_0_24px_rgba(182,242,46,0.35)] transition hover:brightness-110`;
export const OUTLINE_BUTTON =
  'rounded-full border border-volt/70 px-7 py-3 text-volt transition hover:bg-volt/10 hover:text-white';
