// Pure rules for going fullscreen on an Android phone's first tap. The browser side is
// src/components/AutoFullscreen.tsx.

/** Phones only: a touch screen whose short side is under this many CSS pixels (tablets are 600+). */
export const PHONE_MAX_SHORT_SIDE = 600;

/** A tap here opens the keyboard: going fullscreen at the same time would make the page jump. */
export const TYPING_TARGETS =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

/** sessionStorage key: set once the user leaves fullscreen, so it is not forced back this visit. */
export const EXITED_KEY = 'auto-fullscreen-exited';

export type ScreenState = {
  /** The browser has the Fullscreen API (iPhone Safari does not). */
  canFullscreen: boolean;
  isFullscreen: boolean;
  /** A finger is the main pointer (`pointer: coarse`). */
  isTouch: boolean;
  /** The screen's shorter side in CSS pixels. */
  shortSide: number;
  wasExited: boolean;
};

export function shouldAutoFullscreen(screen: ScreenState): boolean {
  if (!screen.canFullscreen || screen.isFullscreen || screen.wasExited) return false;
  return screen.isTouch && screen.shortSide < PHONE_MAX_SHORT_SIDE;
}
