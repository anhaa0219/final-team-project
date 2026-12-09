import { UserButton } from '@clerk/nextjs';
import { Suspense } from 'react';
import { DrivingBackdrop } from '@/components/backdrop/DrivingBackdrop';
import { SceneClock } from '@/components/backdrop/SceneClock';
import { CtaLink } from '@/components/game/CtaLink';
import { GameFrame } from '@/components/game/GameFrame';
import { GameNav } from '@/components/game/GameNav';
import { HintChips } from '@/components/game/HintChips';
import { GRADIENT_TEXT } from '@/lib/ui';
import { ProgressCount } from '../_components/ProgressCount';

/** Home after sign-in: headline and start button over the city drive, progress + clock below. */
export function MenuFeature() {
  return (
    <GameFrame>
      <DrivingBackdrop />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/50 via-ink/20 to-ink/85 md:bg-gradient-to-r md:from-ink/85 md:via-ink/15 md:to-transparent" />
      <div className="pointer-events-none relative flex h-full flex-col">
        <div className="pointer-events-auto">
          <GameNav active="menu" right={<UserButton />} />
        </div>
        <div className="flex flex-1 flex-col justify-center gap-5 px-4 sm:gap-7 sm:px-8 md:px-16">
          <p className="text-xs uppercase tracking-[0.35em] text-brand sm:text-sm">
            Жолоочийн сургалт
          </p>
          <h1 className="font-display text-5xl font-black leading-[0.95] sm:text-7xl lg:text-8xl">
            800 тест
            <span className={`block ${GRADIENT_TEXT}`}>Симуляци</span>
          </h1>
          <p className="max-w-lg text-sm text-white/75 sm:text-base">
            20 бүлэг, 800 хичээл. Бүлэг бүрийн эхний хичээл нээлттэй — зөв жолоодвол дараагийнх нь
            нээгдэнэ.
          </p>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <CtaLink href="/simulation" label="Симуляци эхлэх" />
            <span className="rounded-full border border-white/20 px-5 py-3 text-sm text-white/40 sm:px-7">
              800 тест · Удахгүй
            </span>
          </div>
        </div>
        <footer className="flex flex-col gap-4 px-4 pb-4 sm:px-8 sm:pb-8 md:flex-row md:items-end md:justify-between md:px-16">
          <div className="space-y-4">
            <Suspense fallback={<p className="text-sm text-white/40">…</p>}>
              <ProgressCount />
            </Suspense>
            <div className="hidden md:block">
              <HintChips />
            </div>
          </div>
          <SceneClock />
        </footer>
      </div>
    </GameFrame>
  );
}
