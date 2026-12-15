'use client';
import { useSyncExternalStore } from 'react';
import { PANEL } from '@/lib/ui';
import { selectorLabel } from '../_lib/gearbox';
import { isOverLimit } from '../_lib/speedLimit';
import { START_HUD, type HudStore } from '../_lib/hudStore';
import { BeltWarning } from './BeltWarning';
import { CabinLamps } from './CabinLamps';

/** Two bordered glass panels: speed + limit on the left, gear, rpm and time on the right. */
export function Hud({ hud, speedLimit }: { hud: HudStore; speedLimit?: number }) {
  const snapshot = useSyncExternalStore(hud.subscribe, hud.get, () => START_HUD);
  const limit = speedLimit ?? snapshot.limitKmh ?? 60;
  const isOver = isOverLimit(snapshot.speedKmh, limit);
  return (
    <>
      {!snapshot.cabin.belt && <BeltWarning />}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-8 text-white">
        <div className={`${PANEL} px-8 py-5`}>
          <p
            className={`font-display text-7xl font-black tabular-nums ${isOver ? 'text-rose-400' : 'text-brand'}`}
          >
            {Math.round(snapshot.speedKmh)}
          </p>
          <p className="text-sm uppercase tracking-[0.3em] text-white/60">км/ц · хязгаар {limit}</p>
        </div>
        <div className={`${PANEL} px-8 py-5 text-right`}>
          <CabinLamps cabin={snapshot.cabin} timeSeconds={snapshot.timeSeconds} />
          <p className="font-display text-4xl font-black tabular-nums text-brand">
            {selectorLabel(snapshot.selector, snapshot.gear)}
          </p>
          <p className="text-sm tabular-nums text-white/60">
            {Math.round(snapshot.rpm)} rpm · {snapshot.timeSeconds.toFixed(1)} с
          </p>
        </div>
      </div>
    </>
  );
}
