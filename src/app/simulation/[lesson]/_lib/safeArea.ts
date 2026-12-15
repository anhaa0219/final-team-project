// Corner spacing shared by the lesson overlays, so nothing slides under the back button.
export const EDGE_LEFT = 'max(0.75rem, env(safe-area-inset-left))';
export const EDGE_TOP = 'max(0.75rem, env(safe-area-inset-top))';
/** Top padding of a full-screen overlay: its panel starts below the back button. */
export const BELOW_BACK_BUTTON = 'max(4rem, calc(env(safe-area-inset-top) + 3.5rem))';
/** The mobile speed panel sits under the back button in the top-left corner. */
export const UNDER_BACK_BUTTON = `calc(${EDGE_TOP} + 3rem)`;
