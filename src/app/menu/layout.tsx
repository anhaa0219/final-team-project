import { Suspense } from 'react';
import { PlacementRedirect } from '@/components/placement/PlacementRedirect';

export default function MenuLayout({ children }: LayoutProps<'/menu'>) {
  return (
    <>
      {children}
      <Suspense fallback={null}>
        <PlacementRedirect />
      </Suspense>
    </>
  );
}
