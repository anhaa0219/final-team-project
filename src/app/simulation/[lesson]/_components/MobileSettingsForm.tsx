'use client';
import { useSyncExternalStore } from 'react';
import { updateMobileSettings, useMobileSettings } from '../_hooks/useMobileSettings';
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
        ]}
        onChange={(steering) => updateMobileSettings({ steering })}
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
