'use client';
import { useAuth } from '@clerk/nextjs';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { FeedbackForm } from './FeedbackForm';

/** A drive in progress (`/simulation/<lesson>`): the button would cover the touch controls. */
function isDrivingPath(pathname: string): boolean {
  return /^\/simulation\/[^/]+/.test(pathname);
}

/** Bottom-right "Санал хүсэлт · Хөгжүүлэлт" button for signed-in users; opens the feedback panel. */
export function FeedbackButton() {
  const { isSignedIn } = useAuth();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  if (!isSignedIn || isDrivingPath(pathname)) return null;

  return (
    // Inset to sit inside GameFrame's glowing border (frame padding + border + its rounded corner).
    <div className="fixed right-5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 flex flex-col items-end gap-3 sm:right-7 sm:bottom-7 md:right-10 md:bottom-10">
      {isOpen && <FeedbackForm pagePath={pathname} onClose={() => setIsOpen(false)} />}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 rounded-full border border-brand/60 bg-ink/90 px-4 py-2.5 text-sm font-semibold text-brand shadow-[0_0_20px_rgba(255,196,0,0.25)] transition hover:bg-black hover:text-white"
        >
          <span aria-hidden>💬</span>
          Санал хүсэлт · Хөгжүүлэлт
        </button>
      )}
    </div>
  );
}
