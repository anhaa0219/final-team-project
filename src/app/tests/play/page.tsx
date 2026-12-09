import type { Metadata } from 'next';
import { Suspense } from 'react';
import { TopicTest } from '@/app/tests/play/_features/TopicTest';

export const metadata: Metadata = {
  title: 'ЗХД-ийн зурагтай тест',
  description: 'Цахим шалгалтын зурагтай асуултуудыг 3D-ээр харж хариулах дасгал.',
};

export default function PictureTestPage({ searchParams }: PageProps<'/tests/play'>) {
  return (
    <Suspense fallback={<div className="h-dvh bg-[#0b0b0d]" />}>
      <TopicTest searchParams={searchParams} />
    </Suspense>
  );
}
