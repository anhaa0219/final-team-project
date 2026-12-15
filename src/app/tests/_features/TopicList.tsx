import { Suspense } from 'react';
import { BackLink } from '@/components/game/BackLink';
import { GameFrame } from '@/components/game/GameFrame';
import { GameNav } from '@/components/game/GameNav';
import { NavActions } from '@/components/game/NavActions';
import { GRADIENT_TEXT } from '@/lib/ui';
import { TopicGrid } from '@/app/tests/_features/TopicGrid';

// «Ерөнхий тестийн сэдэв» жагсаалт — сэдэв дээр дарж шууд тестэд орно
export function TopicList() {
  return (
    <GameFrame>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,196,0,0.12),transparent_60%)]" />
      <div className="relative h-full overflow-y-auto">
        <GameNav active="tests" right={<NavActions />} />
        <div className="space-y-8 px-6 pb-12 md:px-16">
          <BackLink href="/menu" />
          <h1 className="font-display text-5xl font-black md:text-6xl">
            Сэдвээ <span className={GRADIENT_TEXT}>сонго</span>
          </h1>
          <Suspense fallback={<p className="text-white/40">Ачаалж байна…</p>}>
            <TopicGrid />
          </Suspense>
        </div>
      </div>
    </GameFrame>
  );
}
