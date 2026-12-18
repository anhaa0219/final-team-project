import { Suspense } from 'react';
import { BackLink } from '@/components/game/BackLink';
import { GameFrame } from '@/components/game/GameFrame';
import { GameNav } from '@/components/game/GameNav';
import { NavActions } from '@/components/game/NavActions';
import { GRADIENT_TEXT } from '@/lib/ui';
import { CarPicker } from './_components/CarPicker';
import { SignCredits } from './_components/SignCredits';
import { LevelMapFeature } from './_features/LevelMapFeature';

export default function SimulationPage({ searchParams }: PageProps<'/simulation'>) {
  return (
    <GameFrame>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,196,0,0.12),transparent_60%)]" />
      <div className="relative h-full overflow-y-auto">
        <GameNav active="simulation" right={<NavActions />} />
        {/* Phones (narrow or held sideways): the levels first, the car picker after them */}
        <div className="flex flex-col gap-8 px-6 pb-12 md:px-16">
          <div className="space-y-8">
            <BackLink href="/menu" />
            <h1 className="font-display text-5xl font-black tiny:text-4xl! md:text-6xl">
              Хичээлээ <span className={GRADIENT_TEXT}>сонго</span>
            </h1>
          </div>
          <div className="max-md:order-1 tiny:order-1">
            <CarPicker />
          </div>
          <Suspense fallback={<p className="text-white/40">Ачаалж байна…</p>}>
            <LevelMapFeature searchParams={searchParams} />
          </Suspense>
          <div className="max-md:order-2 tiny:order-2">
            <SignCredits />
          </div>
        </div>
      </div>
    </GameFrame>
  );
}
