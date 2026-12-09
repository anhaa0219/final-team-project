import { BRAND_TAGLINE } from '@/components/brand/BrandLogo';
import { DrivingBackdrop } from '@/components/backdrop/DrivingBackdrop';
import { SceneClock } from '@/components/backdrop/SceneClock';
import { GameFrame } from '@/components/game/GameFrame';
import { GameNav } from '@/components/game/GameNav';
import { HintChips } from '@/components/game/HintChips';
import { GRADIENT_TEXT } from '@/lib/ui';
import { SignInPanel } from '../_components/SignInPanel';

/**
 * Framed login over the live city drive. Phones: headline, then the sign-in card, scrolling.
 * Desktop: big headline and the clock card left, sign-in card right.
 */
export function LoginFeature() {
  return (
    <GameFrame>
      <DrivingBackdrop />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/30 to-ink/80 lg:bg-gradient-to-r lg:from-ink/85 lg:via-ink/10 lg:to-ink/40" />
      <div className="relative flex h-full flex-col overflow-y-auto lg:pointer-events-none lg:overflow-hidden">
        <div className="pointer-events-auto">
          <GameNav
            right={
              <span className="hidden rounded-full border border-brand px-4 py-2 text-sm text-brand sm:inline">
                Нэвтрэх
              </span>
            }
          />
        </div>
        <main className="grid flex-1 items-center gap-8 px-4 pb-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12 lg:px-16 lg:pb-10">
          <section className="min-w-0 space-y-4 pt-2 sm:space-y-6 lg:pt-0">
            <p className="text-xs uppercase tracking-[0.35em] text-brand sm:text-sm">
              Жолоочийн сургалт · 3D
            </p>
            <h1 className="font-display text-4xl font-black leading-[0.95] sm:text-6xl xl:text-8xl">
              Жолоодож сур,
              <span className={`block ${GRADIENT_TEXT}`}>шалгалтаа ав</span>
            </h1>
            <p className="max-w-lg text-sm text-white/75 sm:text-base">
              {BRAND_TAGLINE}. Замын хөдөлгөөний дүрмийн 800 тест, хотын бодит орчинд 3D симуляциар
              — гэрлэн дохио, явган хүн, бороо, цас, шөнийн зам.
            </p>
            <div className="hidden md:block">
              <HintChips />
            </div>
            <SceneClock className="hidden sm:block" />
          </section>
          <div className="pointer-events-auto mx-auto w-full min-w-0 max-w-sm lg:mx-0">
            <SignInPanel />
          </div>
          <SceneClock className="mx-auto sm:hidden" />
        </main>
      </div>
    </GameFrame>
  );
}
