'use client';
import { useState } from 'react';
import { useMobileViewport } from '../_hooks/useMobileViewport';
import { ControlsList } from './ControlsList';
import { MobileIcon } from './MobileIcon';
import { MobileSettingsSheet } from './MobileSettingsSheet';

const KEYS = [
  ['W / ↑', 'Хурдасгах'],
  ['S / ↓', 'Тоормос'],
  ['A D / ← →', 'Жолоо'],
  ['Space', 'Гар тоормос'],
  ['R', 'Ухрах / Урагшаа'],
  ['Q / E', 'Зүүн / баруун дохио'],
  ['H', 'Осол ослын дохио'],
  ['L', 'Гэрэл'],
  ['B', 'Хамгаалах бүс'],
  ['T', 'Ослын зогсолтын тэмдэг'],
  ['M', 'Дуу унтраах'],
  ['C', 'Камер солих'],
  ['Хулгана', 'Тийш харах'],
];

const TOUCH = [
  ['⛓', 'Эхлээд бүсээ зүүнэ'],
  ['Хурд / Тоормос', 'Дарж байхад ажиллана'],
  ['P R N D', 'Араа: хуруугаар дээш доош гулсуулна'],
  ['◀ ⚠ ▶', 'Дохио'],
  ['📷 ⚙', 'Камер, тохиргоо'],
];

/**
 * The briefing's controls: keyboard keys on a computer; on a phone, a short touch legend and a
 * button that opens the same ⚙ sheet as during the drive (the settings live only there).
 */
export function ControlsHint() {
  const { isMobile } = useMobileViewport();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  if (isMobile) {
    return (
      <div className="flex flex-col items-start gap-3">
        <ControlsList rows={TOUCH} />
        <button
          type="button"
          onClick={() => setIsSettingsOpen(true)}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-bold ring-1 ring-white/20"
        >
          <MobileIcon name="settings" className="size-5" /> Тохиргоо
        </button>
        {isSettingsOpen && <MobileSettingsSheet onClose={() => setIsSettingsOpen(false)} />}
      </div>
    );
  }
  return <ControlsList rows={KEYS} />;
}
