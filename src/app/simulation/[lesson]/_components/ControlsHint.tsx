'use client';
import { useMobileViewport } from '../_hooks/useMobileViewport';
import { ControlsList } from './ControlsList';
import { MobileSettingsForm } from './MobileSettingsForm';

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
  ['M', 'Дуу унтраах'],
  ['C', 'Камер солих'],
  ['Хулгана', 'Тийш харах'],
];

const TOUCH = [
  ['⛓', 'Эхлээд хамгаалах бүсээ зүүнэ'],
  ['Хурд / Тоормос', 'Баруун доод дөрөө: дарж байхад ажиллана'],
  ['P R N D', 'Баруун талын араа (зогссон үед солино)'],
  ['◀ ⚠ ▶', 'Дохио'],
  ['📷 ⚙', 'Камер, тохиргоо'],
];

/** The briefing's controls: keyboard keys on a computer; on a phone, touch tips + the settings. */
export function ControlsHint() {
  const { isMobile } = useMobileViewport();
  if (isMobile) {
    return (
      <div className="flex flex-col gap-4">
        <ControlsList rows={TOUCH} />
        <MobileSettingsForm />
      </div>
    );
  }
  return <ControlsList rows={KEYS} />;
}
