import { Suspense } from 'react';
import { AdminSkeleton } from '../_components/AdminSkeleton';
import { AdminDashboard, type AdminSearchParams } from './AdminDashboard';

/** The admin page: the dashboard reads the session per request, so it streams in behind a skeleton. */
export function AdminFeature({ searchParams }: { searchParams: AdminSearchParams }) {
  return (
    <div className="min-h-dvh bg-[#0b0b0d] text-white">
      <Suspense fallback={<AdminSkeleton />}>
        <AdminDashboard searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
