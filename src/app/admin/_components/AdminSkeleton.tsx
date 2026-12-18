/** Shown while the admin data loads: the page's shape, quietly pulsing. */
export function AdminSkeleton() {
  return (
    <div className="lg:flex" aria-busy aria-label="Ачаалж байна">
      <div className="hidden h-dvh w-60 shrink-0 border-r border-white/[0.07] bg-[#0f1012] lg:block" />
      <div className="flex-1 space-y-6 px-4 py-8 sm:px-8 lg:px-10">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-white/[0.06]" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-white/[0.04]" />
          ))}
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-white/[0.04]" />
          ))}
        </div>
      </div>
    </div>
  );
}
