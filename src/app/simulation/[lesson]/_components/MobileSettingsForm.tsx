'use client';
import { useState, useSyncExternalStore } from 'react';
import { updateMobileSettings, useMobileSettings } from '../_hooks/useMobileSettings';
import { requestTiltPermission } from '../_hooks/useTiltSteering';
import type { QualityChoice, SteeringMode } from '../_lib/mobileSettings';
import { MobileOptionRow } from './MobileOptionRow';

const noSubscribe = () => () => {};

function toggleFullscreen() {
  const request = document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen({ navigationUI: 'hide' });
  request.catch((error: unknown) => console.error('fullscreen refused', error));
}

/** The phone control choices. Shown on the briefing and behind the ⚙ button while driving. */
export function MobileSettingsForm() {
  const settings = useMobileSettings();
  const canVibrate = useSyncExternalStore(
    noSubscribe,
    () => typeof navigator.vibrate === 'function',
    () => false,
  );
  const canTilt = useSyncExternalStore(
    noSubscribe,
    () => 'DeviceOrientationEvent' in window,
    () => false,
  );
  const [isTiltRefused, setIsTiltRefused] = useState(false);
  const chooseSteering = async (steering: SteeringMode) => {
    const isAllowed = steering !== 'tilt' || (await requestTiltPermission());
    setIsTiltRefused(!isAllowed);
    if (isAllowed) updateMobileSettings({ steering });
  };
  // iPhone Safari has no Fullscreen API: the button only shows where it works.
  const canFullscreen = useSyncExternalStore(
    noSubscribe,
    () => document.fullscreenEnabled === true,
    () => false,
  );
  return (
    <div className="flex flex-col gap-3">
      <MobileOptionRow<SteeringMode>
        label="Жолоо"
        value={settings.steering}
        options={[
          { value: 'buttons', label: '◀ ▶ Товч' },
          { value: 'wheel', label: 'Хүрд' },
          ...(canTilt ? [{ value: 'tilt' as const, label: 'Хазайлт' }] : []),
        ]}
        onChange={(steering) => void chooseSteering(steering)}
      />
      {isTiltRefused && (
        <p role="alert" className="-mt-1 text-xs text-rose-300">
          Утас хөдөлгөөн мэдрэгчийг зөвшөөрсөнгүй. Товч эсвэл хүрдээр жолоодно уу.
        </p>
      )}
      <MobileOptionRow
        label="Авто хурд"
        value={settings.autoGas ? 'on' : 'off'}
        options={[
          { value: 'on', label: 'Асаах' },
          { value: 'off', label: 'Унтраах' },
        ]}
        onChange={(value) => updateMobileSettings({ autoGas: value === 'on' })}
      />
      <MobileOptionRow
        label="Жолооны тал"
        value={settings.hand}
        options={[
          { value: 'right', label: 'Жолоо зүүн талд' },
          { value: 'left', label: 'Жолоо баруун талд' },
        ]}
        onChange={(hand) => updateMobileSettings({ hand })}
      />
      <MobileOptionRow<QualityChoice>
        label="Зургийн чанар"
        value={settings.quality}
        options={[
          { value: 'auto', label: 'Авто' },
          { value: 0, label: 'Бага' },
          { value: 1, label: 'Дунд' },
          { value: 2, label: 'Өндөр' },
        ]}
        onChange={(quality) => updateMobileSettings({ quality })}
      />
      {canVibrate && (
        <MobileOptionRow
          label="Чичиргээ"
          value={settings.haptics ? 'on' : 'off'}
          options={[
            { value: 'on', label: 'Асаах' },
            { value: 'off', label: 'Унтраах' },
          ]}
          onChange={(value) => updateMobileSettings({ haptics: value === 'on' })}
        />
      )}
      {canFullscreen && (
        <button
          type="button"
          onClick={toggleFullscreen}
          className="min-h-11 rounded-xl border border-white/20 bg-white/5 px-3 text-sm font-bold"
        >
          ⛶ Бүтэн дэлгэц
        </button>
      )}
    </div>
  );
}
