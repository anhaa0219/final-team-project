/** A key → action list (keyboard keys or touch buttons) on the briefing. */
export function ControlsList({ rows }: { rows: string[][] }) {
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 [@media(max-height:480px)]:gap-y-1 text-sm">
      {rows.map(([key, action]) => (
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
