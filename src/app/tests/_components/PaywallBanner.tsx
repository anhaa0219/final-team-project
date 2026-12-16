import Link from 'next/link';
import { formatMnt, PRICE_MNT } from '@/lib/pricing';
import { PANEL, PRIMARY_BUTTON } from '@/lib/ui';

/** Top of /tests for free users: what the 800 tests cost and a button to /pay. */
export function PaywallBanner() {
  return (
    <div
      className={`${PANEL} flex flex-col items-start gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7`}
    >
      <div>
        <p className="font-display text-xl font-black text-brand sm:text-2xl">
          800 тест — сард {formatMnt(PRICE_MNT)}
        </p>
        <p className="mt-1 text-sm text-white/65">
          Эхний 20 тест үнэгүй. Төлбөрөөр 24 сэдвийн бүх асуулт, симуляцийн бүх түвшин нээгдэнэ.
          Автоматаар сунгагдахгүй.
        </p>
      </div>
      <Link href="/pay" className={`${PRIMARY_BUTTON} shrink-0`}>
        Бүгдийг нээх
      </Link>
    </div>
  );
}
