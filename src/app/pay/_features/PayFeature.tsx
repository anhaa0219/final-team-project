import { UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import { AccessUnknown } from '@/components/AccessUnknown';
import { BackLink } from '@/components/game/BackLink';
import { GameFrame } from '@/components/game/GameFrame';
import { GameNav } from '@/components/game/GameNav';
import { getAccess } from '@/lib/access';
import { formatDay } from '@/lib/pricing';
import { OUTLINE_BUTTON } from '@/lib/ui';
import { PayButton } from '../_components/PayButton';
import { PriceCard } from '../_components/PriceCard';
import { startCheckout } from '../_lib/startCheckout';

type PayFeatureProps = { searchParams: Promise<{ error?: string | string[] }> };

/** /pay: the offer for free users, the end date + extend for paid users, a note for admins. */
export async function PayFeature({ searchParams }: PayFeatureProps) {
  const [access, { error }] = await Promise.all([getAccess(), searchParams]);
  if (access.kind === 'unknown') return <AccessUnknown />;
  const status =
    access.kind === 'paid' ? (
      <p className="rounded-2xl bg-brand/10 px-4 py-3 text-center font-semibold text-brand">
        Эрх {formatDay(access.until)} хүртэл
      </p>
    ) : null;
  return (
    <GameFrame>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,196,0,0.12),transparent_60%)]" />
      <div className="relative h-full overflow-y-auto">
        <GameNav right={<UserButton />} />
        <div className="space-y-6 px-6 pb-12 md:px-16">
          <BackLink href="/menu" />
          <div className="flex flex-col items-center gap-4">
            {error && (
              <p className="w-full max-w-md rounded-2xl border border-rose-400/40 bg-rose-400/10 px-4 py-3 text-center text-sm text-rose-200">
                Төлбөр эхлүүлж чадсангүй. Дахин оролдоно уу.
              </p>
            )}
            <PriceCard status={status}>
              {access.kind === 'admin' ? (
                <div className="flex flex-col items-center gap-3 text-center">
                  <p className="font-semibold text-brand">Танд бүх зүйл нээлттэй</p>
                  <Link href="/menu" className={OUTLINE_BUTTON}>
                    Цэс рүү
                  </Link>
                </div>
              ) : (
                <form action={startCheckout}>
                  <PayButton
                    label={access.kind === 'paid' ? 'Сунгах (+30 хоног)' : 'Wire-ээр төлөх'}
                  />
                </form>
              )}
            </PriceCard>
          </div>
        </div>
      </div>
    </GameFrame>
  );
}
