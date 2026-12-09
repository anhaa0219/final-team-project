import type { ReactNode } from 'react';

/**
 * The app's signature look: every screen lives inside one big rounded frame with a glowing
 * brand yellow → orange gradient border, floating on black. Tighter on phones.
 */
export function GameFrame({ children }: { children: ReactNode }) {
  return (
    <div className="h-dvh w-full bg-[#0b0b0d] p-1.5 sm:p-3 md:p-5">
      <div className="h-full rounded-[1.4rem] bg-gradient-to-br from-brand via-brand/50 to-brand-hot p-[2px] shadow-[0_0_40px_rgba(255,196,0,0.18)] sm:rounded-[2.25rem]">
        <div className="relative h-full overflow-hidden rounded-[calc(1.4rem-2px)] bg-ink sm:rounded-[calc(2.25rem-2px)]">
          {children}
        </div>
      </div>
    </div>
  );
}
