'use client';
import Link from 'next/link';
import { useEffect } from 'react';
import { markFreeDriveSeen, useFreeDriveSeen } from '@/lib/freeDrive';
import { FREE_DRIVE_HREF } from '@/lib/freeDriveHref';
import { GRADIENT_TEXT, OUTLINE_BUTTON, PANEL, PRIMARY_BUTTON } from '@/lib/ui';

/** First visit only: straight behind the wheel before any lesson or test. Esc or "later" closes it. */
export function FreeDriveInvite() {
  const isSeen = useFreeDriveSeen();
  useEffect(() => {
    if (isSeen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') markFreeDriveSeen();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isSeen]);

  if (isSeen) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="free-drive-title"
      className="absolute inset-0 z-40 flex items-center-safe justify-center overflow-y-auto bg-black/60 p-4"
    >
      <div
        className={`${PANEL} my-auto w-full max-w-lg space-y-4 p-6 text-center text-white sm:p-10`}
      >
        <h2
          id="free-drive-title"
          className={`font-display text-3xl font-black leading-tight sm:text-5xl ${GRADIENT_TEXT}`}
        >
          Хотоор нэг тойрох уу?
        </h2>
        <p className="text-base text-white/80">
          Хичээлээс өмнө жолооны ард суугаад үзээрэй. Дуртай тийшээ яв, од цуглуул. Алдаа гаргасан ч
          унахгүй.
        </p>
        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-center">
          <Link href={FREE_DRIVE_HREF} autoFocus className={PRIMARY_BUTTON}>
            Жолоодъё
          </Link>
          <button type="button" onClick={markFreeDriveSeen} className={OUTLINE_BUTTON}>
            Дараа болъё
          </button>
        </div>
      </div>
    </div>
  );
}
