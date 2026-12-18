'use client';
import { useEffect, useState, useSyncExternalStore, type CSSProperties } from 'react';
import type { InputReader } from '../_hooks/useDrivingInput';
import { updateMobileSettings, useMobileSettings } from '../_hooks/useMobileSettings';
import { useWakeLock } from '../_hooks/useWakeLock';
import { cruiseTarget } from '../_lib/assist';
import type { CameraView } from '../_lib/carLayout';
import { START_HUD, type HudStore } from '../_lib/hudStore';
import { MobileDrivingHud } from './MobileDrivingHud';
import { MobileGearLever } from './MobileGearLever';
import { MobileIcon } from './MobileIcon';
import { MobileSettingsSheet } from './MobileSettingsSheet';
import { MobileSignalButtons } from './MobileSignalButtons';
import { MobileSpeedometer } from './MobileSpeedometer';
import { MobileSteerButtons } from './MobileSteerButtons';
import { MobileTiltControl } from './MobileTiltControl';
import { MobileTouchButton } from './MobileTouchButton';
import { PedalControls } from './PedalControls';
import { SteeringWheelControl } from './SteeringWheelControl';

// One size unit for the thumb controls: ~61 px on a 320 px phone, 112 px max on tablets. `dvmin`
// is the screen you see: `vmin` assumes the browser bars are hidden, and this page never scrolls.
const SIZES = { '--ctl': 'clamp(56px, 19dvmin, 112px)' } as CSSProperties;

type MobileDriveControlsProps = {
  input: InputReader;
  hud: HudStore;
  view: CameraView;
  speedLimit?: number; // the first-chapter lessons have one fixed limit
  hasTriangle?: boolean; // the level asks for the warning triangle: show its button
  onToggleView: () => void;
  canCruise?: boolean; // Авто хурд: off where the car must creep (parking)
  onPauseChange?: (isPaused: boolean) => void; // the drive stops while ⚙ is open
};

// Corners keep clear of notches and the home bar.
const TOP = 'max(0.75rem, env(safe-area-inset-top))';
const LEFT = 'max(0.75rem, env(safe-area-inset-left))';
const RIGHT = 'max(0.75rem, env(safe-area-inset-right))';
const BOTTOM = 'max(0.75rem, env(safe-area-inset-bottom))';
const BESIDE_BACK = `calc(${LEFT} + 2.75rem + 0.5rem)`; // the ← Буцах button holds the corner

/**
 * Every touch control of a phone drive, floating over a full-screen road (game layout):
 * speed top left; settings, camera, lights and belt top right; wheel bottom left with the
 * signals right above it; speedometer bottom centre; gear lever and pedals bottom right.
 * Left-handed mirrors the bottom.
 */
export function MobileDriveControls({
  input,
  hud,
  view,
  speedLimit,
  hasTriangle = false,
  onToggleView,
  canCruise = true,
  onPauseChange,
}: MobileDriveControlsProps) {
  const snapshot = useSyncExternalStore(hud.subscribe, hud.get, () => START_HUD);
  const settings = useMobileSettings();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  useWakeLock();

  // With Авто хурд on, the car would drive on under the sheet: stop it and let go of every control.
  const showSettings = (isOpen: boolean) => {
    if (isOpen) input.clearTouchInput();
    onPauseChange?.(isOpen);
    setIsSettingsOpen(isOpen);
  };

  // Авто хурд only in D with the belt on; otherwise the pedals alone drive the car.
  const limit = speedLimit ?? snapshot.limitKmh ?? 60;
  const isCruising =
    canCruise && settings.autoGas && snapshot.selector === 'D' && snapshot.cabin.belt;
  const cruise = isCruising ? cruiseTarget(limit) : null;
  useEffect(() => input.setCruise(cruise), [input, cruise]);
  useEffect(() => () => input.setCruise(null), [input]);
  const { cabin } = snapshot;
  return (
    <div className="pointer-events-none absolute inset-0 z-20 select-none text-white" style={SIZES}>
      <div
        className="absolute flex flex-col items-start gap-1"
        style={{ top: TOP, left: BESIDE_BACK }}
      >
        <MobileDrivingHud speedKmh={snapshot.speedKmh} limitKmh={limit} />
        {!cabin.belt && (
          <p
            role="alert"
            className="text-sm font-bold text-rose-300 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
          >
            Бүсээ зүүнэ үү
          </p>
        )}
      </div>
      <div className="absolute grid grid-cols-2 gap-1.5" style={{ top: TOP, right: RIGHT }}>
        <MobileTouchButton label="Удирдлагын тохиргоо" onPress={() => showSettings(true)}>
          <MobileIcon name="settings" />
        </MobileTouchButton>
        <MobileTouchButton label="Камер солих" isActive={view === 'chase'} onPress={onToggleView}>
          <MobileIcon name="camera" />
        </MobileTouchButton>
        <MobileTouchButton
          label="Гэрэл"
          isActive={cabin.lights !== 'off'}
          onPress={() => input.pressCabinKey('lights')}
        >
          <MobileIcon name="headlight" />
        </MobileTouchButton>
        <MobileTouchButton
          label={cabin.belt ? 'Хамгаалах бүс зүүсэн' : 'Хамгаалах бүс зүүх'}
          isActive={cabin.belt}
          isAlert={!cabin.belt}
          onPress={() => input.pressCabinKey('belt')}
        >
          <MobileIcon name="belt" />
        </MobileTouchButton>
        {hasTriangle && (
          <MobileTouchButton
            label="Ослын зогсолтын тэмдэг"
            isActive={cabin.triangle}
            onPress={() => input.pressCabinKey('triangle')}
          >
            <MobileIcon name="triangle" />
          </MobileTouchButton>
        )}
      </div>
      <div
        className={`absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 ${settings.hand === 'left' ? 'flex-row-reverse' : ''}`}
        style={{ paddingBottom: BOTTOM, paddingLeft: LEFT, paddingRight: RIGHT }}
      >
        {/* Signals right above the steering (wheel, ◀ ▶ or tilt); left-handed, both move right. */}
        <div className="flex flex-col items-center gap-1.5">
          <MobileSignalButtons
            cabin={cabin}
            timeSeconds={snapshot.timeSeconds}
            onPress={input.pressCabinKey}
          />
          {settings.steering === 'wheel' && <SteeringWheelControl input={input} />}
          {settings.steering === 'tilt' && <MobileTiltControl input={input} />}
          {settings.steering === 'buttons' && <MobileSteerButtons input={input} />}
        </div>
        <div className="flex items-end gap-1.5 portrait:hidden">
          <MobileSpeedometer
            speedKmh={snapshot.speedKmh}
            limitKmh={limit}
            selector={snapshot.selector}
            gear={snapshot.gear}
          />
          {canCruise && (
            <MobileTouchButton
              label="Авто хурд"
              isActive={settings.autoGas}
              onPress={() => updateMobileSettings({ autoGas: !settings.autoGas })}
            >
              <MobileIcon name="auto" />
            </MobileTouchButton>
          )}
        </div>
        {/* Landscape phones: lever beside the pedals; tall screens (portrait) stack it above. */}
        <div className="flex items-end gap-2 portrait:flex-col portrait:items-end [@media(min-height:520px)]:flex-col [@media(min-height:520px)]:items-end">
          <MobileGearLever selector={snapshot.selector} onSelect={input.requestSelector} />
          <PedalControls input={input} />
        </div>
      </div>
      {isSettingsOpen && <MobileSettingsSheet onClose={() => showSettings(false)} />}
    </div>
  );
}
