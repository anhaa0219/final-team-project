'use client';

import { useState, useSyncExternalStore } from 'react';
import type { InputReader } from '../_hooks/useDrivingInput';
import type { CameraView } from '../_lib/carLayout';
import { START_HUD, type HudStore } from '../_lib/hudStore';

type Props = {
  hud: HudStore;
  input: InputReader;
  speedLimit?: number;
  isPortrait: boolean;
  isPaused: boolean;
  view: CameraView;
  onPause: () => void;
  onResume: () => void;
  onRetry: () => void;
  onToggleCamera: () => void;
  onSelectDirection: (reverse: boolean) => void;
};

type MobileAction = {
  label: string;
  name: string;
  action: () => void;
  pressed?: boolean;
  disabled?: boolean;
  title?: string;
};

const ACTION =
  'pointer-events-auto flex h-11 min-w-11 touch-manipulation items-center justify-center rounded-xl border px-2 text-xs font-bold shadow-lg select-none';
const MUTED_ACTION = 'border-white/20 bg-slate-950/85 text-white';
const ACTIVE_ACTION = 'border-amber-300 bg-amber-400/25 text-amber-100';

function gearLabel(gear: number): string {
  return gear < 0 ? 'R' : `D${gear}`;
}

export function MobileDrivingHud({
  hud,
  input,
  speedLimit,
  isPortrait,
  isPaused,
  view,
  onPause,
  onResume,
  onRetry,
  onToggleCamera,
  onSelectDirection,
}: Props) {
  const snapshot = useSyncExternalStore(hud.subscribe, hud.get, () => START_HUD);
  const [dismissedOrientation, setDismissedOrientation] = useState(false);
  const [confirmRetry, setConfirmRetry] = useState(false);
  const limit = speedLimit ?? snapshot.limitKmh ?? 60;
  const isOverLimit = snapshot.speedKmh > limit + 3;
  const canShift = snapshot.speedKmh <= 1.08;
  const actions: MobileAction[] = [
    {
      label: snapshot.cabin.signal === 'left' ? 'L ✓' : 'L',
      name: 'Зүүн дохио',
      pressed: snapshot.cabin.signal === 'left',
      action: () => input.queueCabinKey('signalLeft'),
    },
    {
      label: snapshot.cabin.signal === 'right' ? 'R ✓' : 'R',
      name: 'Баруун дохио',
      pressed: snapshot.cabin.signal === 'right',
      action: () => input.queueCabinKey('signalRight'),
    },
    {
      label: 'CAM',
      name: view === 'cockpit' ? 'Гадна камер руу шилжих' : 'Салоны камер руу шилжих',
      pressed: view === 'chase',
      action: onToggleCamera,
    },
    {
      label: snapshot.gear < 0 ? 'D' : 'R',
      name: snapshot.gear < 0 ? 'Урагш явах араа сонгох' : 'Ухрах араа сонгох',
      title: canShift ? 'Зөвхөн зогссон үед араа солино' : 'Араа солихын тулд зогсоно уу',
      disabled: !canShift,
      action: () => onSelectDirection(snapshot.gear > 0),
    },
    { label: 'II', name: 'Түр зогсоох', action: onPause },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 z-10 text-white">
      <section
        aria-label="Жолоодлогын үзүүлэлт"
        className="absolute w-36 rounded-2xl border border-white/15 bg-slate-950/85 px-3 py-2 shadow-xl backdrop-blur-sm"
        style={{
          left: 'max(0.75rem, env(safe-area-inset-left))',
          top: 'max(0.75rem, env(safe-area-inset-top))',
        }}
      >
        <div className="flex items-baseline justify-between gap-2">
          <strong
            className={`font-display text-3xl leading-none font-black tabular-nums ${isOverLimit ? 'text-rose-300' : 'text-brand'}`}
          >
            {Math.round(snapshot.speedKmh)}
            <span className="ml-1 text-[10px] font-semibold text-white/70">км/ц</span>
          </strong>
          <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-xs font-bold">
            {gearLabel(snapshot.gear)}
          </span>
        </div>
        <div className="mt-1 flex justify-between text-[11px] text-white/75">
          <span>Хязгаар {limit}</span>
          <span>{snapshot.timeSeconds.toFixed(1)}с</span>
        </div>
        <div className="mt-1 text-right text-[10px] tabular-nums text-white/65">
          {Math.round(snapshot.rpm)} RPM
        </div>
      </section>

      {!isPaused && (
        <nav
          aria-label="Жолоодлогын нэмэлт удирдлага"
          className="absolute flex flex-wrap justify-end gap-1"
          style={{
            top: 'max(0.75rem, env(safe-area-inset-top))',
            right: 'max(0.75rem, env(safe-area-inset-right))',
            maxWidth: 'min(14rem, calc(100vw - 11rem))',
          }}
        >
          {actions.map((action) => (
            <button
              key={action.name}
              type="button"
              className={`${ACTION} ${action.pressed ? ACTIVE_ACTION : MUTED_ACTION} disabled:cursor-not-allowed disabled:opacity-40`}
              aria-label={action.name}
              aria-pressed={action.pressed}
              disabled={action.disabled}
              title={action.title}
              onClick={action.action}
            >
              {action.label}
            </button>
          ))}
        </nav>
      )}

      {isPortrait && !dismissedOrientation && !isPaused && (
        <div
          className="pointer-events-auto absolute left-1/2 flex w-[min(18rem,calc(100%-2rem))] -translate-x-1/2 items-center justify-between gap-3 rounded-xl border border-white/15 bg-slate-950/90 px-3 py-2 text-xs font-medium text-white/90 shadow-xl"
          style={{ bottom: 'max(10rem, calc(env(safe-area-inset-bottom) + 9rem))' }}
          role="status"
        >
          <span>Хэвтээ горимд зам илүү сайн харагдана.</span>
          <button
            type="button"
            className="min-h-8 min-w-8 touch-manipulation rounded-lg bg-white/10 text-base"
            aria-label="Байрлалын сануулгыг хаах"
            onClick={() => setDismissedOrientation(true)}
          >
            ×
          </button>
        </div>
      )}

      {isPaused && (
        <div className="pointer-events-auto absolute inset-0 z-30 grid place-items-center bg-slate-950/75 p-5 backdrop-blur-sm">
          <section
            className="w-full max-w-xs rounded-2xl border border-white/15 bg-slate-900 p-5 text-center shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-pause-title"
            aria-describedby={confirmRetry ? 'mobile-retry-description' : undefined}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && confirmRetry) setConfirmRetry(false);
            }}
          >
            <h2 id="mobile-pause-title" className="text-xl font-bold">
              Түр зогссон
            </h2>
            {confirmRetry && (
              <p id="mobile-retry-description" className="mt-2 text-sm text-white/70">
                Одоогийн оролдлогыг эхнээс нь эхлүүлэх үү?
              </p>
            )}
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                autoFocus
                className={`min-h-11 touch-manipulation rounded-xl px-5 font-bold ${confirmRetry ? 'border border-white/20' : 'bg-amber-400 text-slate-950'}`}
                onClick={confirmRetry ? () => setConfirmRetry(false) : onResume}
              >
                {confirmRetry ? 'Болих' : 'Үргэлжлүүлэх'}
              </button>
              <button
                type="button"
                className={`min-h-11 touch-manipulation rounded-xl px-4 font-semibold ${confirmRetry ? 'bg-amber-400 font-bold text-slate-950' : 'border border-white/20'}`}
                onClick={confirmRetry ? onRetry : () => setConfirmRetry(true)}
              >
                Дахин эхлүүлэх
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
