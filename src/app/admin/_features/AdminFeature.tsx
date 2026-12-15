import Link from 'next/link';
import { Suspense } from 'react';
import { GRADIENT_TEXT } from '@/lib/ui';
import { AdminDashboard, type AdminSearchParams } from './AdminDashboard';

/** Static header (prerendered) + the admin-only dashboard, which reads the session per request. */
export function AdminFeature({ searchParams }: { searchParams: AdminSearchParams }) {
  return (
    <main className="min-h-dvh bg-[#0b0b0d] px-4 py-6 text-white sm:px-8 md:px-12">
      <header className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-brand">Жолооч</p>
          <h1 className={`font-display text-3xl font-black sm:text-4xl ${GRADIENT_TEXT}`}>
            Админ самбар
          </h1>
        </div>
        <Link href="/menu" className="text-sm text-white/60 transition hover:text-brand">
          ← Цэс рүү
        </Link>
      </header>
      <Suspense fallback={<p className="text-sm text-white/40">Ачаалж байна…</p>}>
        <AdminDashboard searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
