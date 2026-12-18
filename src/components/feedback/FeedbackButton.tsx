'use client';
import { useAuth } from '@clerk/nextjs';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { FeedbackForm } from './FeedbackForm';

/**
 * A drive in progress (`/simulation/<lesson>`) or a test (`/tests/play`): the button would cover
 * the touch controls, the "finish test" button and the result card.
 */
function isBusyPath(pathname: string): boolean {
  return /^\/simulation\/[^/]+/.test(pathname) || pathname.startsWith('/tests/play');
}

/**
 * Bottom-right "Санал хүсэлт · Хөгжүүлэлт" button for signed-in users; opens the feedback panel.
 * Phones and tablets (below `lg`) get only the 💬 icon, 44 px, so it covers less of the page.
 */
export function FeedbackButton() {
  const { isSignedIn } = useAuth();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  if (!isSignedIn || isBusyPath(pathname)) return null;

  return (
    // Inset to sit inside GameFrame's glowing border (frame padding + border + its rounded corner).
    <div className="fixed right-5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 flex flex-col items-end gap-3 sm:right-7 sm:bottom-7 md:right-10 md:bottom-10">
      {isOpen && <FeedbackForm pagePath={pathname} onClose={() => setIsOpen(false)} />}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Санал хүсэлт · Хөгжүүлэлт"
          className="flex size-11 items-center justify-center gap-2 rounded-full border border-brand/60 bg-ink/90 text-sm font-semibold text-brand shadow-[0_0_20px_rgba(255,196,0,0.25)] transition hover:bg-black hover:text-white lg:size-auto lg:px-4 lg:py-2.5"
        >
          <span aria-hidden>💬</span>
          <span className="hidden lg:inline">Санал хүсэлт · Хөгжүүлэлт</span>
        </button>
      )}
    </div>
  );
}
