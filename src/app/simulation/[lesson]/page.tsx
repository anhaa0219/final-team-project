import { Suspense } from 'react';
import { LoadingScreen } from '@/components/LoadingScreen';
import { LessonFeature } from './_features/LessonFeature';

export default function LessonPage({ params, searchParams }: PageProps<'/simulation/[lesson]'>) {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <LessonFeature params={params} searchParams={searchParams} />
    </Suspense>
  );
}
