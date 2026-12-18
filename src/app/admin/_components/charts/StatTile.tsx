type StatTileProps = {
  label: string;
  value: string;
  /** One short line under the value: what it is measured against. */
  hint?: string;
  /** Marks the tile the section is about. */
  accent?: boolean;
};

/** A labelled number. Big values use proportional figures (they read tighter than tabular). */
export function StatTile({ label, value, hint, accent = false }: StatTileProps) {
  return (
    <div
      className={`rounded-2xl border p-4 ${
        accent ? 'border-brand/40 bg-brand/[0.06]' : 'border-white/[0.07] bg-[#17181b]'
      }`}
    >
      <p className="text-xs text-white/50">{label}</p>
      <p
        className={`mt-2 text-[28px] font-semibold leading-none ${accent ? 'text-brand' : 'text-white'}`}
      >
        {value}
      </p>
      {hint && <p className="mt-2 text-[11px] text-white/40">{hint}</p>}
    </div>
  );
}
