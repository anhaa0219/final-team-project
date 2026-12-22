import { Suspense } from 'react';
import { DrivingBackdrop } from '@/components/backdrop/DrivingBackdrop';
import { CtaLink } from '@/components/game/CtaLink';
import { GameFrame } from '@/components/game/GameFrame';
import { GameNav } from '@/components/game/GameNav';
import { HintChips } from '@/components/game/HintChips';
import { NavActions } from '@/components/game/NavActions';
import { PRICE_MNT } from '@/lib/pricing';
import { GRADIENT_TEXT } from '@/lib/ui';
import { DriverCount } from '../_components/DriverCount';
import { ProgressCount } from '../_components/ProgressCount';

/**
 * Home after sign-in: headline and start button over the city drive, progress below, the
 * all-time sign-up count in the top-right corner under the nav.
 * Short screens (phones in landscape) get a smaller headline and scroll if it still won't fit.
 */
export function MenuFeature() {
  return (
    <GameFrame>
      <DrivingBackdrop />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/50 via-ink/20 to-ink/85 md:bg-gradient-to-r md:from-ink/85 md:via-ink/15 md:to-transparent" />
      <div className="pointer-events-none relative flex h-full flex-col overflow-y-auto overscroll-contain [@media(max-height:480px)]:pointer-events-auto">
        <div className="pointer-events-auto">
          <GameNav active="menu" right={<NavActions />} />
        </div>
        <div className="absolute right-4 top-20 z-10 sm:right-8 sm:top-24 md:right-16 tiny:top-[4.75rem]!">
          <Suspense fallback={null}>
            <DriverCount />
          </Suspense>
        </div>
        <div className="flex flex-1 flex-col justify-center gap-5 px-4 sm:gap-7 sm:px-8 md:px-16 short:gap-3!">
          <p className="text-xs uppercase tracking-[0.35em] text-brand sm:text-sm">
            Жолоочийн сургалт
          </p>
          <h1 className="font-display text-5xl font-black leading-[0.95] sm:text-7xl lg:text-8xl laptop:text-6xl short:text-5xl! tiny:text-4xl!">
            800 тест
            <span className={`block ${GRADIENT_TEXT}`}>Симуляци</span>
          </h1>
          <p className="max-w-lg text-sm text-white/75 sm:text-base short:hidden">
            Эхний 20 тест, бүлэг бүрийн эхний түвшин үнэгүй · бүгдийг{' '}
            <span className="whitespace-nowrap">
              сард <span className="font-bold text-brand">{PRICE_MNT}₮</span>.
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <CtaLink href="/simulation" label="Симуляци эхлэх" />
            <CtaLink href="/tests" label="800 тест эхлэх" variant="outline" />
          </div>
        </div>
        <footer className="flex flex-col gap-4 px-4 pb-4 sm:px-8 sm:pb-8 md:flex-row md:items-end md:justify-between md:px-16 short:gap-2! short:pb-2!">
          <div className="space-y-4">
            <Suspense
              fallback={
                <div className="h-[78px] w-full max-w-sm rounded-3xl bg-ink/60 sm:tall:h-[145px]" />
              }
            >
              <ProgressCount />
            </Suspense>
            <div className="hidden md:block short:hidden!">
              <HintChips />
            </div>
          </div>
        </footer>
      </div>
    </GameFrame>
  );
}
