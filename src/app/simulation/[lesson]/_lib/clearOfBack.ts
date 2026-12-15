// Padding that keeps a full-screen card (briefing, result) clear of the ← Буцах corner button:
// below it on tall screens, beside it on short landscape phones (where the button is arrow-only).
export const CLEAR_OF_BACK =
  'pt-[calc(max(0.75rem,env(safe-area-inset-top))+3.5rem)] [@media(max-height:480px)]:pt-[max(0.75rem,env(safe-area-inset-top))] [@media(max-height:480px)]:pl-16';
