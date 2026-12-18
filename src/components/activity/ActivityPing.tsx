'use client';
import { useAuth } from '@clerk/nextjs';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { markActiveToday } from '@/lib/activity';

const UB_DAY = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Ulaanbaatar',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/**
 * Tells the server "this user was here today", at most once a day per user and browser. Checked on
 * every page change too, so a tab left open past midnight still counts the next day.
 */
export function ActivityPing() {
  const { isSignedIn, userId } = useAuth();
  const pathname = usePathname();
  useEffect(() => {
    if (!isSignedIn || !userId) return;
    const key = `jolooch-active:${userId}`;
    const today = UB_DAY.format(new Date());
    try {
      if (localStorage.getItem(key) === today) return;
    } catch {
      // storage blocked (private mode): ping anyway, the server ignores repeats
    }
    markActiveToday()
      .then((isRecorded) => {
        if (!isRecorded) return;
        try {
          localStorage.setItem(key, today);
        } catch {
          // storage blocked: the next page load pings again, which is harmless
        }
      })
      .catch((error: unknown) => console.error('ActivityPing failed', error));
  }, [isSignedIn, userId, pathname]);
  return null;
}
