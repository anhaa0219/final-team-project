const KEYS = [
  ['W / ↑', 'Хурдасгах'],
  ['S / ↓', 'Тоормос'],
  ['A D / ← →', 'Жолоо'],
  ['Space', 'Гар тоормос'],
  ['R', 'Ухрах / Урагшаа'],
  ['M', 'Дуу унтраах'],
  ['C', 'Камер солих'],
  ['Хулгана', 'Тийш харах'],
];

export function ControlsHint() {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-sm">
      {KEYS.map(([key, action]) => (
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
