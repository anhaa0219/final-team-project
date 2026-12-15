'use client';
import { useSyncExternalStore } from 'react';
import type { InputReader } from '../_hooks/useDrivingInput';
import type { CameraView } from '../_lib/carLayout';
import { START_HUD, type HudStore } from '../_lib/hudStore';
import type { QualityChoice } from './DriveCanvas';
import { MobileCabinPanel } from './MobileCabinPanel';
import { MobileGearSelector } from './MobileGearSelector';
import { MobileSignalButtons } from './MobileSignalButtons';
import { PedalControls } from './PedalControls';
import { SteeringWheelControl } from './SteeringWheelControl';

type MobileDriveControlsProps = {
  input: InputReader;
  hud: HudStore;
  view: CameraView;
  quality: QualityChoice;
  onToggleView: () => void;
  onQualityChange: (quality: QualityChoice) => void;
};

/** Every touch control of a phone drive: cabin + gears top right, signals + wheel + pedals below. */
export function MobileDriveControls({
  input,
  hud,
  view,
  quality,
  onToggleView,
  onQualityChange,
}: MobileDriveControlsProps) {
  const snapshot = useSyncExternalStore(hud.subscribe, hud.get, () => START_HUD);
  return (
    <div className="pointer-events-none absolute inset-0 z-20 select-none text-white">
      <div
        className="absolute flex flex-col items-end gap-1.5"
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
        className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-3 sm:px-6"
        style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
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
