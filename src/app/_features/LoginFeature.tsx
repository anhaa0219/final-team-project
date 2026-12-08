import { DrivingBackdrop } from '@/components/backdrop/DrivingBackdrop';
import { GameFrame } from '@/components/game/GameFrame';
import { GameNav } from '@/components/game/GameNav';
import { HintChips } from '@/components/game/HintChips';
import { GRADIENT_TEXT } from '@/lib/ui';
import { SignInPanel } from '../_components/SignInPanel';

/** Framed login: interactive drive behind, big two-tone headline left, sign-in card right. */
export function LoginFeature() {
  return (
    <GameFrame>
      <DrivingBackdrop />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/85 via-black/35 to-black/60" />
      <div className="pointer-events-none relative flex h-full flex-col">
        <div className="pointer-events-auto">
          <GameNav
            right={
              <span className="rounded-full border border-volt px-5 py-2 text-sm text-volt">
                Нэвтрэх
              </span>
            }
          />
        </div>
        <div className="flex flex-1 items-center justify-between gap-12 px-6 pb-10 md:px-16">
          <div className="hidden max-w-2xl space-y-6 md:block">
            <h1 className="font-display text-7xl font-black leading-[0.95] lg:text-8xl">
              Жолоодож сур,
              <span className={`block ${GRADIENT_TEXT}`}>шалгалтаа ав</span>
            </h1>
            <p className="max-w-lg text-white/70">
              Замын хөдөлгөөний дүрмийн 800 тест — одоо 3D симуляциар. Жинхэнэ физиктэй машин,
              гэрлэн дохио, явган хүн, эсрэг урсгал.
            </p>
            <HintChips />
          </div>
          <div className="pointer-events-auto w-full max-w-sm">
            <SignInPanel />
          </div>
        </div>
      </div>
    </GameFrame>
  );
}
