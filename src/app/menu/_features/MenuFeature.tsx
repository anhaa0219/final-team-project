import { UserButton } from '@clerk/nextjs';
import { Suspense } from 'react';
import { DrivingBackdrop } from '@/components/backdrop/DrivingBackdrop';
import { CtaLink } from '@/components/game/CtaLink';
import { GameFrame } from '@/components/game/GameFrame';
import { GameNav } from '@/components/game/GameNav';
import { HintChips } from '@/components/game/HintChips';
import { GRADIENT_TEXT } from '@/lib/ui';
import { ProgressCount } from '../_components/ProgressCount';

export function MenuFeature() {
  return (
    <GameFrame>
      <DrivingBackdrop />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/85 via-black/30 to-transparent" />
      <div className="pointer-events-none relative flex h-full flex-col">
        <div className="pointer-events-auto">
          <GameNav active="menu" right={<UserButton />} />
        </div>
        <div className="flex flex-1 flex-col justify-center gap-7 px-6 md:px-16">
          <p className="text-sm uppercase tracking-[0.4em] text-volt">Жолоочийн сургалт</p>
          <h1 className="font-display text-7xl font-black leading-[0.95] lg:text-8xl">
            800 тест
            <span className={`block ${GRADIENT_TEXT}`}>Симуляци</span>
          </h1>
          <p className="max-w-lg text-white/70">
            20 бүлэг, 800 хичээл. Бүлэг бүрийн эхний хичээл нээлттэй — зөв жолоодвол дараагийнх нь
            нээгдэнэ.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <CtaLink href="/simulation" label="Симуляци эхлэх" />
            <span className="rounded-full border border-white/20 px-7 py-3 text-white/40">
              800 тест · Удахгүй
            </span>
          </div>
        </div>
        <footer className="flex flex-wrap items-end justify-between gap-4 px-6 pb-8 md:px-16">
          <Suspense fallback={<p className="text-sm text-white/40">…</p>}>
            <ProgressCount />
          </Suspense>
          <HintChips />
        </footer>
      </div>
    </GameFrame>
  );
}
