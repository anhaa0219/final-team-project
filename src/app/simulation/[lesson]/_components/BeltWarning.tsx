'use client';

/** A blinking reminder at the top of the screen while the seat belt is off: the car won't move. */
export function BeltWarning() {
  return (
    <div
      role="alert"
      className="pointer-events-none absolute inset-x-0 top-6 flex justify-center px-4"
    >
      <div className="flex animate-pulse items-center gap-3 rounded-2xl border border-rose-300/60 bg-rose-600/85 px-6 py-3 text-white shadow-lg backdrop-blur">
        <span className="text-3xl leading-none" aria-hidden>
          ⛓
        </span>
        <div>
          <p className="text-lg font-bold">Хамгаалах бүсээ зүүнэ үү!</p>
          <p className="text-sm text-white/85">
            Бүс зүүгээгүй үед машин хөдлөхгүй. <kbd className="rounded bg-white/20 px-1.5">B</kbd>{' '}
            товчийг дарна уу.
          </p>
        </div>
      </div>
    </div>
  );
}
