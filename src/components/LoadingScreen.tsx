import { ACCENT_GRADIENT, GRADIENT_TEXT } from '@/lib/ui';

type LoadingScreenProps = {
  /** 0–100. Leave out for a moving bar when progress is unknown (server loading). */
  percent?: number;
  message?: string;
  /** Fades the screen out; it stops catching clicks right away. */
  hidden?: boolean;
};

/** Full-screen "Жолооч" loading screen with a glowing progress bar. */
export function LoadingScreen({
  percent,
  message = 'Ачаалж байна…',
  hidden = false,
}: LoadingScreenProps) {
  const known = percent !== undefined;
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy={!hidden}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-[#0b0b0d] px-6 text-white transition-opacity duration-500 motion-reduce:transition-none ${
        hidden ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <p className={`font-display text-4xl font-black sm:text-5xl ${GRADIENT_TEXT}`}>Жолооч</p>
      <div className="flex w-full max-w-80 items-center gap-3">
        <div className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-white/10 ring-1 ring-white/10">
          <div
            className={`h-full rounded-full ${ACCENT_GRADIENT} shadow-[0_0_16px_rgba(255,196,0,0.6)] ${
              known ? 'transition-[width] duration-300' : 'loading-slide w-1/3'
            }`}
            style={known ? { width: `${percent}%` } : undefined}
          />
        </div>
        {known && (
          <span className="w-11 text-right font-display text-lg font-black tabular-nums">
            {percent}%
          </span>
        )}
      </div>
      <p className="text-xs uppercase tracking-[0.3em] text-white/55">{message}</p>
    </div>
  );
}
