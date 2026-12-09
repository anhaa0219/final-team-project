import { useId } from 'react';

type BrandMarkProps = { className?: string; title?: string };

const WHITE = '#ffffff';
const YELLOW = '#ffc400';
const CAP_TOP = 'M20 24 L50 11 L80 24 L50 37 Z';
const CAP_BAND = 'M33 30 v7 c9 5.5 25 5.5 34 0 v-7 L50 37 Z';

/**
 * The Жолооч mark: graduation cap over a steering wheel, a road running into it.
 * The road and the cap are cut out of the wheel with a mask, so it sits on any background.
 */
export function BrandMark({ className = 'h-10 w-10', title }: BrandMarkProps) {
  const maskId = `brand-cut-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
          <rect width="100" height="100" fill={WHITE} />
          <path d="M50 59 L92 100 H8 Z" fill="#000" />
          <circle cx="50" cy="62" r="5.5" fill="#000" />
          <path d={CAP_TOP} fill="#000" stroke="#000" strokeWidth="6" />
          <path d={CAP_BAND} fill="#000" stroke="#000" strokeWidth="6" />
        </mask>
      </defs>
      <g mask={`url(#${maskId})`} fill={WHITE}>
        <path
          fillRule="evenodd"
          d="M50 27a35 35 0 1 1 0 70a35 35 0 1 1 0-70Zm0 9.5a25.5 25.5 0 1 0 0 51a25.5 25.5 0 1 0 0-51Z"
        />
        <path d="M26 61c6-10 42-10 48 0l2 9c-10-6-42-6-52 0Z" />
      </g>
      <path
        d="M15 96 L50 61 L85 96"
        fill="none"
        stroke={WHITE}
        strokeWidth="6.5"
        strokeLinejoin="round"
      />
      <g fill={YELLOW}>
        <path d="M48.7 69 h2.6 l0.8 4.5 h-4.2 Z" />
        <path d="M47.8 77.5 h4.4 l1.2 6.5 h-6.8 Z" />
        <path d="M46.6 88 h6.8 l1.6 8.5 h-10 Z" />
        <path d={CAP_TOP} />
        <path d={CAP_BAND} />
        <path d="M76.6 25 h2.4 v11 h-2.4 Z" />
        <path d="M77.8 34.5 c2.4 3.2 3.3 5 3.3 6.5 a3.3 3.3 0 0 1 -6.6 0 c0 -1.5 0.9 -3.3 3.3 -6.5 Z" />
      </g>
    </svg>
  );
}
