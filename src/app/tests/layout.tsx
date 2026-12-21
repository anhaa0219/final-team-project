import { Suspense } from 'react';
import { PlacementRedirect } from '@/components/placement/PlacementRedirect';

export default function TestsLayout({ children }: LayoutProps<'/tests'>) {
  return (
    <>
      {children}
      <Suspense fallback={null}>
        <PlacementRedirect />
      </Suspense>
    </>
  );
}
