import Link from 'next/link';
import { getAccess } from '@/lib/access';
import { navBadge } from '@/lib/accessRules';
import { formatDay } from '@/lib/pricing';

const CHIP =
  'rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition sm:text-sm';

/** Top-bar chip: "Premium" offer for free users, the paid end date (or "Сунгах" near the end). */
export async function AccessChip() {
  const badge = navBadge(await getAccess(), new Date());
  if (!badge) return null;
  if (badge.kind === 'premium') {
    return (
      <Link
        href="/pay"
        className={`${CHIP} bg-gradient-to-r from-brand to-brand-hot text-black hover:brightness-110`}
      >
        Premium
      </Link>
    );
  }
  if (badge.renew) {
    return (
      <Link href="/pay" className={`${CHIP} border border-brand text-brand hover:bg-brand/10`}>
        Сунгах · {formatDay(badge.until)}
      </Link>
    );
  }
  return (
    <span className={`${CHIP} hidden border border-white/15 text-white/70 sm:inline`}>
      {formatDay(badge.until)} хүртэл
    </span>
  );
}
