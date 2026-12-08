import type { ReactNode } from 'react';

/**
 * The app's signature look: every screen lives inside one big rounded frame with a glowing
 * volt → sun gradient border, floating on black.
 */
export function GameFrame({ children }: { children: ReactNode }) {
  return (
    <div className="h-dvh w-full bg-[#050505] p-3 md:p-5">
      <div className="h-full rounded-[2.25rem] bg-gradient-to-br from-volt via-volt/60 to-sun p-[2px] shadow-[0_0_40px_rgba(182,242,46,0.18)]">
        <div className="relative h-full overflow-hidden rounded-[calc(2.25rem-2px)] bg-black">
          {children}
        </div>
      </div>
    </div>
  );
}
