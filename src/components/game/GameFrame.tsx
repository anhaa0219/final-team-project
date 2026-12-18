import type { ReactNode } from 'react';

type GameFrameProps = {
  children: ReactNode;
  isFullBleed?: boolean; // the drive: a phone on its side shows the road edge to edge
};

// Phones on their side (`tiny`, ≤ 480 px tall) are wide, so the width breakpoints would give them
// the desktop padding. They keep the thin phone frame instead, clear of the notch; the drive
// drops it altogether, because every pixel of height counts and its controls avoid the notch.
const OUTER = {
  framed:
    'tiny:py-1.5! tiny:pl-[max(0.375rem,env(safe-area-inset-left))]! tiny:pr-[max(0.375rem,env(safe-area-inset-right))]!',
  bleed: 'tiny:p-0!',
};
const BORDER = { framed: 'tiny:rounded-[1.4rem]!', bleed: 'tiny:rounded-none! tiny:p-0!' };
const INSIDE = { framed: 'tiny:rounded-[calc(1.4rem-2px)]!', bleed: 'tiny:rounded-none!' };

/**
 * The app's signature look: every screen lives inside one big rounded frame with a glowing
 * brand yellow → orange gradient border, floating on black. Tighter on phones.
 */
export function GameFrame({ children, isFullBleed = false }: GameFrameProps) {
  const look = isFullBleed ? 'bleed' : 'framed';
  return (
    <div className={`h-dvh w-full bg-[#0b0b0d] p-1.5 sm:p-3 md:p-5 ${OUTER[look]}`}>
      <div
        className={`h-full rounded-[1.4rem] bg-gradient-to-br from-brand via-brand/50 to-brand-hot p-[2px] shadow-[0_0_40px_rgba(255,196,0,0.18)] sm:rounded-[2.25rem] ${BORDER[look]}`}
      >
        <div
          className={`relative h-full overflow-hidden rounded-[calc(1.4rem-2px)] bg-ink sm:rounded-[calc(2.25rem-2px)] ${INSIDE[look]}`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
