'use client';

import { useSyncExternalStore } from 'react';
import { START_HUD, type HudStore } from '../_lib/hudStore';

type Props = {
  hud: HudStore;
  speedLimit?: number;
  isPortrait: boolean;
};

function gearLabel(gear: number): string {
  return gear < 0 ? 'R' : `D${gear}`;
}

/** Display-only mobile HUD foundation. Shows existing HUD state; no input controls. */
export function MobileDrivingHud({ hud, speedLimit, isPortrait }: Props) {
  const snapshot = useSyncExternalStore(hud.subscribe, hud.get, () => START_HUD);
  const limit = speedLimit ?? snapshot.limitKmh ?? 60;
  const isOverLimit = snapshot.speedKmh > limit + 3;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 text-white">
      <div
        className="absolute left-3 top-3 rounded-2xl border border-white/15 bg-slate-950/75 px-3 py-2 shadow-xl"
        style={{
          left: 'max(0.75rem, env(safe-area-inset-left))',
          top: 'max(0.75rem, env(safe-area-inset-top))',
        }}
      >
        <div
          className={`font-display text-3xl font-black tabular-nums ${isOverLimit ? 'text-rose-400' : 'text-brand'}`}
        >
          {Math.round(snapshot.speedKmh)}{' '}
          <span className="text-xs font-semibold tracking-wide text-white/70">км/ц</span>
        </div>
        <div className="text-[10px] uppercase tracking-wider text-white/70">
          Хязгаар {limit} • {gearLabel(snapshot.gear)} • {snapshot.timeSeconds.toFixed(1)}с
        </div>
        <div className="text-[10px] uppercase tracking-wider text-white/60">
          {Math.round(snapshot.rpm)} rpm
        </div>
      </div>
      {isPortrait && (
        <div
          className="absolute left-1/2 top-1/2 w-[min(18rem,calc(100%-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-center text-sm font-semibold shadow-xl"
        >
          Утсаа хэвтээ байрлалд эргүүлээд жолоодно уу.
        </div>
      )}
    </div>
  );
}
