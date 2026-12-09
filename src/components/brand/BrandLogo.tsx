import { BrandMark } from './BrandMark';

export const BRAND_NAME = 'Жолооч';
export const BRAND_TAGLINE =
  'Замын хөдөлгөөний дүрэм, жолооны онолын интерактив сургалтын платформ';

const SIZES = {
  sm: { mark: 'h-9 w-9 sm:h-10 sm:w-10', word: 'text-xl sm:text-2xl', swoosh: 'h-1.5' },
  lg: { mark: 'h-16 w-16 sm:h-20 sm:w-20', word: 'text-4xl sm:text-5xl', swoosh: 'h-2.5' },
} as const;

type BrandLogoProps = { size?: keyof typeof SIZES; withTagline?: boolean };

/** Mark + slanted "жолооч" wordmark with the yellow brush swoosh under it. */
export function BrandLogo({ size = 'sm', withTagline = false }: BrandLogoProps) {
  const look = SIZES[size];
  return (
    <span className="inline-flex items-center gap-2.5 sm:gap-3">
      <BrandMark className={`${look.mark} shrink-0 drop-shadow-[0_0_14px_rgba(255,196,0,0.35)]`} />
      <span className="flex flex-col">
        <span
          className={`font-display font-black italic lowercase leading-none tracking-tight ${look.word}`}
        >
          {BRAND_NAME}
        </span>
        <svg viewBox="0 0 120 8" preserveAspectRatio="none" className={`${look.swoosh} w-full`}>
          <path d="M2 6 C30 1 80 0 118 3 C80 3 34 5 2 8 Z" fill="#ffc400" />
        </svg>
        {withTagline && (
          <span className="mt-2 max-w-xs text-xs leading-snug text-steel sm:text-sm">
            {BRAND_TAGLINE}
          </span>
        )}
      </span>
    </span>
  );
}
