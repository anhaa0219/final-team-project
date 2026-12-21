import { Suspense } from 'react';
import { PlacementRedirect } from '@/components/placement/PlacementRedirect';

export default function SimulationLayout({ children }: LayoutProps<'/simulation'>) {
  return (
    <>
      {children}
      <Suspense fallback={null}>
        <PlacementRedirect />
      </Suspense>
    </>
  );
}
