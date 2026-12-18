// Corner spacing shared by the lesson overlays, so nothing slides under the back button.
export const EDGE_LEFT = 'max(0.75rem, env(safe-area-inset-left))';
export const EDGE_TOP = 'max(0.75rem, env(safe-area-inset-top))';
/**
 * Padding that keeps a full-screen card (briefing, result) clear of the back button: below it on
 * tall screens, beside it on short landscape phones (where the button shows only its arrow).
 */
export const CLEAR_OF_BACK =
  'pt-[calc(max(0.75rem,env(safe-area-inset-top))+3.5rem)] [@media(max-height:480px)]:pt-[max(0.75rem,env(safe-area-inset-top))] [@media(max-height:480px)]:pl-[calc(max(0.75rem,env(safe-area-inset-left))+3.5rem)]';
