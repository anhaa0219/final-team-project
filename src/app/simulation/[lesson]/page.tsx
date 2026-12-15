import type { Viewport } from 'next';
import { Suspense } from 'react';
import { LoadingScreen } from '@/components/LoadingScreen';
import { LessonFeature } from './_features/LessonFeature';

// A game screen: no pinch or double-tap zoom while the thumbs are on the controls.
export const viewport: Viewport = { maximumScale: 1, viewportFit: 'cover' };

export default function LessonPage({ params, searchParams }: PageProps<'/simulation/[lesson]'>) {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <LessonFeature params={params} searchParams={searchParams} />
    </Suspense>
  );
}
