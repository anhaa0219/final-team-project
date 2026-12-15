import Link from 'next/link';
import { OUTLINE_BUTTON, PANEL } from '@/lib/ui';

/** Shown when the access check could not reach the database or Clerk: never locks, never unlocks. */
export function AccessUnknown() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#0b0b0d] px-4 text-white">
      <div className={`${PANEL} flex max-w-md flex-col items-center gap-5 px-8 py-10 text-center`}>
        <p className="font-display text-2xl font-black text-brand">Шалгаж чадсангүй</p>
        <p className="text-white/70">Таны эрхийг одоо шалгаж чадсангүй. Дахин оролдоно уу.</p>
        <Link href="/menu" className={OUTLINE_BUTTON}>
          Цэс рүү
        </Link>
      </div>
    </div>
  );
}
