'use client';

type Option<T> = { value: T; label: string };

type MobileOptionRowProps<T extends string | number> = {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

/** One setting as a row of big segmented buttons; the chosen one is lit. */
export function MobileOptionRow<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: MobileOptionRowProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-col gap-1">
      <span className="text-xs font-semibold uppercase tracking-wider text-white/60">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <button
            key={String(option.value)}
            type="button"
            role="radio"
            aria-checked={option.value === value}
            onClick={() => onChange(option.value)}
            className={`min-h-11 flex-1 rounded-xl border px-3 text-sm font-bold ${option.value === value ? 'border-brand bg-brand text-black' : 'border-white/20 bg-white/5 text-white'}`}
            style={{ touchAction: 'manipulation' }}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
