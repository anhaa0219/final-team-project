/** The round arrow bubble that sits next to call-to-action pills. */
export function ArrowCircle({ filled = true }: { filled?: boolean }) {
  const look = filled
    ? 'bg-gradient-to-br from-brand to-brand-hot text-black'
    : 'border border-brand/70 text-brand';
  return (
    <span
      className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition group-hover:rotate-45 ${look}`}
      aria-hidden
    >
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
      >
        <path d="M7 17 17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
