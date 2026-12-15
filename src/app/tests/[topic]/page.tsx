import type { Metadata } from 'next';
import { Suspense } from 'react';
import { QuestionList } from '@/app/tests/[topic]/_features/QuestionList';

export const metadata: Metadata = {
  title: 'Сэдвийн асуултууд',
  description: 'Сэдвийн бүх асуулт: аль нэгийг сонгоод тестээ тэндээс эхлүүлнэ.',
};

// Асуултууд төлбөртэй тул хуудсыг build дээр бэлдэхгүй: хүсэлт бүрд эрхийг шалгаад дүрсэлнэ
export default function TopicQuestionsPage({ params }: PageProps<'/tests/[topic]'>) {
  return (
    <Suspense fallback={<div className="h-dvh bg-[#0b0b0d]" />}>
      <QuestionList params={params} />
    </Suspense>
  );
}
