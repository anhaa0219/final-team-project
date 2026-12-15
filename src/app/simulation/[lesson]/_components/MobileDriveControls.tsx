'use client';
import { useSyncExternalStore, type CSSProperties } from 'react';
import type { InputReader } from '../_hooks/useDrivingInput';
import { useWakeLock } from '../_hooks/useWakeLock';
import type { CameraView } from '../_lib/carLayout';
import { START_HUD, type HudStore } from '../_lib/hudStore';
import type { QualityChoice } from './DriveCanvas';
import { MobileCabinPanel } from './MobileCabinPanel';
import { MobileGearSelector } from './MobileGearSelector';
import { MobileSignalButtons } from './MobileSignalButtons';
import { PedalControls } from './PedalControls';
import { SteeringWheelControl } from './SteeringWheelControl';

// One size unit for the thumb controls: ~61 px on a 320 px phone, 112 px max on tablets.
const SIZES = { '--ctl': 'clamp(56px, 19vmin, 112px)' } as CSSProperties;

type MobileDriveControlsProps = {
  input: InputReader;
  hud: HudStore;
  view: CameraView;
  quality: QualityChoice;
  onToggleView: () => void;
  onQualityChange: (quality: QualityChoice) => void;
};

/**
 * Every touch control of a phone drive. Thumbs: signals + wheel bottom left, pedals bottom right.
 * Rare switches top right: two columns in portrait (room for the HUD), two rows in landscape.
 */
export function MobileDriveControls({
  input,
  hud,
  view,
  quality,
  onToggleView,
  onQualityChange,
}: MobileDriveControlsProps) {
  const snapshot = useSyncExternalStore(hud.subscribe, hud.get, () => START_HUD);
  useWakeLock();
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
          quality={quality}
          onPress={input.pressCabinKey}
          onToggleView={onToggleView}
          onQualityChange={onQualityChange}
        />
        <MobileGearSelector selector={snapshot.selector} onSelect={input.requestSelector} />
      </div>
      <div
        className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3"
        style={{
          paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
          paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
          paddingRight: 'max(0.75rem, env(safe-area-inset-right))',
        }}
      >
        <div className="flex flex-col items-start gap-2">
          <MobileSignalButtons
            cabin={snapshot.cabin}
            timeSeconds={snapshot.timeSeconds}
            onPress={input.pressCabinKey}
          />
          <SteeringWheelControl input={input} />
        </div>
        <PedalControls input={input} />
      </div>
    </div>
  );
}
