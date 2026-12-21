import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PlacementFeature } from './_features/PlacementFeature';

export const metadata: Metadata = {
  title: 'Түвшин тогтоох тест',
  description: 'Шалгалтад хэр бэлэн байгаагаа 20 асуултаар шалгах нэг удаагийн үнэгүй тест.',
};

export default function PlacementPage() {
  return (
    <Suspense fallback={<div className="h-dvh bg-[#0b0b0d]" />}>
      <PlacementFeature />
    </Suspense>
  );
}
