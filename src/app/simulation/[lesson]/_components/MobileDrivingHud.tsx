'use client';

import { useSyncExternalStore } from 'react';
import { selectorLabel } from '../_lib/gearbox';
import { START_HUD, type HudStore } from '../_lib/hudStore';
import { EDGE_LEFT, UNDER_BACK_BUTTON } from '../_lib/safeArea';

type Props = {
  hud: HudStore;
  speedLimit?: number;
};

/** Display-only phone HUD: speed, limit, gear and time and a belt reminder. */
export function MobileDrivingHud({ hud, speedLimit }: Props) {
  const snapshot = useSyncExternalStore(hud.subscribe, hud.get, () => START_HUD);
  const limit = speedLimit ?? snapshot.limitKmh ?? 60;
  const isOverLimit = snapshot.speedKmh > limit + 3;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 text-white">
      <div
        className="absolute left-3 top-3 rounded-2xl border border-white/15 bg-slate-950/75 px-3 py-2 shadow-xl"
        style={{
          left: EDGE_LEFT,
          top: UNDER_BACK_BUTTON,
        }}
      >
        <div
          className={`font-display text-3xl font-black tabular-nums ${isOverLimit ? 'text-rose-400' : 'text-brand'}`}
        >
          {Math.round(snapshot.speedKmh)}{' '}
          <span className="text-xs font-semibold tracking-wide text-white/70">км/ц</span>
        </div>
        <div className="text-[10px] uppercase tracking-wider text-white/70">
          Хязгаар {limit} • {selectorLabel(snapshot.selector, snapshot.gear)}
        </div>
        <div className="text-[10px] tracking-wider text-white/60 tabular-nums">
          {Math.round(snapshot.rpm)} rpm • {snapshot.timeSeconds.toFixed(1)} с
        </div>
        {!snapshot.cabin.belt && (
          <div role="alert" className="mt-1 text-[11px] font-bold text-rose-300">
            ⛓ Бүсээ зүүнэ үү
          </div>
        )}
      </div>
    </div>
  );
}
