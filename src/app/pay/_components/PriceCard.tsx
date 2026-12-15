import type { ReactNode } from 'react';
import { ACCESS_DAYS, formatMnt, PRICE_MNT } from '@/lib/pricing';
import { PANEL } from '@/lib/ui';

const PERKS = ['800 тест, 24 сэдэв', 'Симуляцийн бүх түвшин', 'Тестийн асуултаас шууд жолоодох'];

/** The offer: price for 30 days, what it unlocks, and the action below (pay, extend or a note). */
export function PriceCard({ status, children }: { status?: ReactNode; children: ReactNode }) {
  return (
    <div className={`${PANEL} flex w-full max-w-md flex-col gap-6 px-6 py-8 sm:px-10 sm:py-10`}>
      <div>
        <p className="text-xs uppercase tracking-[0.35em] text-brand">Бүгдийг нээх</p>
        <p className="mt-2 font-display text-5xl font-black">
          {formatMnt(PRICE_MNT)}
          <span className="ml-2 text-lg font-semibold text-white/60">/ {ACCESS_DAYS} хоног</span>
        </p>
      </div>
      <ul className="space-y-2 text-white/85">
        {PERKS.map((perk) => (
          <li key={perk} className="flex gap-2">
            <span className="text-brand">✓</span>
            {perk}
          </li>
        ))}
      </ul>
      {status}
      {children}
      <p className="text-center text-xs text-white/50">
        QR эсвэл банкны апп. Автоматаар сунгагдахгүй.
      </p>
    </div>
  );
}
