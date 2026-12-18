/** Hover/focus label above a chart mark. `edge` keeps the first and last marks' labels on screen. */
export function Tooltip({ text, edge }: { text: string; edge: 'start' | 'middle' | 'end' }) {
  const place = {
    start: 'left-0',
    middle: 'left-1/2 -translate-x-1/2',
    end: 'right-0',
  }[edge];
  return (
    <span
      role="presentation"
      className={`pointer-events-none absolute bottom-full z-20 mb-2 whitespace-nowrap rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#0b0b0d] opacity-0 shadow-[0_8px_24px_rgba(0,0,0,0.5)] transition-opacity duration-100 group-hover:opacity-100 group-focus-visible:opacity-100 ${place}`}
    >
      {text}
    </span>
  );
}

/** Where a mark sits along the axis, for its tooltip. */
export function edgeOf(index: number, count: number): 'start' | 'middle' | 'end' {
  if (index < count * 0.15) return 'start';
  if (index >= count * 0.85) return 'end';
  return 'middle';
}
