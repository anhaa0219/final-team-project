'use client';
import { useEffect, useState, useSyncExternalStore, type CSSProperties } from 'react';
import type { InputReader } from '../_hooks/useDrivingInput';
import { useMobileSettings } from '../_hooks/useMobileSettings';
import { useWakeLock } from '../_hooks/useWakeLock';
import { cruiseTarget } from '../_lib/assist';
import type { CameraView } from '../_lib/carLayout';
import { START_HUD, type HudStore } from '../_lib/hudStore';
import { MobileCabinPanel } from './MobileCabinPanel';
import { MobileGearSelector } from './MobileGearSelector';
import { MobileSettingsSheet } from './MobileSettingsSheet';
import { MobileSignalButtons } from './MobileSignalButtons';
import { MobileSteerButtons } from './MobileSteerButtons';
import { MobileTiltControl } from './MobileTiltControl';
import { PedalControls } from './PedalControls';
import { SteeringWheelControl } from './SteeringWheelControl';

// One size unit for the thumb controls: ~61 px on a 320 px phone, 112 px max on tablets.
const SIZES = { '--ctl': 'clamp(56px, 19vmin, 112px)' } as CSSProperties;

type MobileDriveControlsProps = {
  input: InputReader;
  hud: HudStore;
  view: CameraView;
  speedLimit?: number; // the first-chapter lessons have one fixed limit
  onToggleView: () => void;
};

/**
 * Every touch control of a phone drive. Thumbs: signals + wheel bottom left, pedals bottom right.
 * Rare switches top right: two columns in portrait (room for the HUD), two rows in landscape.
 */
export function MobileDriveControls({
  input,
  hud,
  view,
  speedLimit,
  onToggleView,
}: MobileDriveControlsProps) {
  const snapshot = useSyncExternalStore(hud.subscribe, hud.get, () => START_HUD);
  const settings = useMobileSettings();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  useWakeLock();

  // Авто хурд only in D with the belt on; otherwise the pedals alone drive the car.
  const limit = speedLimit ?? snapshot.limitKmh ?? 60;
  const isCruising = settings.autoGas && snapshot.selector === 'D' && snapshot.cabin.belt;
  const cruise = isCruising ? cruiseTarget(limit) : null;
  useEffect(() => input.setCruise(cruise), [input, cruise]);
  useEffect(() => () => input.setCruise(null), [input]);
  return (
    <div className="pointer-events-none absolute inset-0 z-20 select-none text-white" style={SIZES}>
      <div
        className="absolute flex items-start gap-1.5 portrait:flex-row-reverse landscape:flex-col landscape:items-end"
        style={{
          right: 'max(0.75rem, env(safe-area-inset-right))',
          top: 'max(0.75rem, env(safe-area-inset-top))',
        }}
      >
        <MobileCabinPanel
          cabin={snapshot.cabin}
          view={view}
          onPress={input.pressCabinKey}
          onToggleView={onToggleView}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
        <MobileGearSelector selector={snapshot.selector} onSelect={input.requestSelector} />
      </div>
      <div
        className={`absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 ${settings.hand === 'left' ? 'flex-row-reverse' : ''}`}
        style={{
          paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
          paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
          paddingRight: 'max(0.75rem, env(safe-area-inset-right))',
        }}
      >
        <div
          className={`flex flex-col gap-2 ${settings.hand === 'left' ? 'items-end' : 'items-start'}`}
        >
          <MobileSignalButtons
            cabin={snapshot.cabin}
            timeSeconds={snapshot.timeSeconds}
            onPress={input.pressCabinKey}
          />
          {settings.steering === 'wheel' && <SteeringWheelControl input={input} />}
          {settings.steering === 'tilt' && <MobileTiltControl input={input} />}
          {settings.steering === 'buttons' && <MobileSteerButtons input={input} />}
        </div>
        <PedalControls input={input} />
      </div>
      {isSettingsOpen && <MobileSettingsSheet onClose={() => setIsSettingsOpen(false)} />}
    </div>
  );
}
