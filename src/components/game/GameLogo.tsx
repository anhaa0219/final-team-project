import Link from 'next/link';
import { BRAND_NAME, BrandLogo } from '@/components/brand/BrandLogo';

/** Brand logo linking home, used in the top bar. */
export function GameLogo() {
  return (
    <Link href="/menu" className="shrink-0" aria-label={`${BRAND_NAME} — нүүр`}>
      <BrandLogo />
    </Link>
  );
}
