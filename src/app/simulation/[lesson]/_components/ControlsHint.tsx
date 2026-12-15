'use client';
import { useMobileViewport } from '../_hooks/useMobileViewport';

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
  ['GAS', 'Дарж байхад хурдасна'],
  ['BRAKE', 'Тоормос'],
  ['STEER', 'Хүрдийг зүүн, баруун тийш чирнэ'],
  ['P R N D', 'Араа (зогссон үед)'],
  ['◀ ⚠ ▶', 'Дохио'],
  ['⛓', 'Хамгаалах бүс — эхлээд зүүнэ'],
  ['📷', 'Камер солих'],
];

/** The controls list on the briefing: keyboard keys on a computer, touch buttons on a phone. */
export function ControlsHint() {
  const { isMobile } = useMobileViewport();
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-sm">
      {(isMobile ? TOUCH : KEYS).map(([key, action]) => (
        <div key={key} className="contents">
          <dt>
            <kbd className="rounded-md border border-brand/50 text-brand px-2 py-0.5 font-mono text-xs">
              {key}
            </kbd>
          </dt>
          <dd className="text-white/60">{action}</dd>
        </div>
      ))}
    </dl>
  );
}
