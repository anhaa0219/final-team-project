import type { Metadata } from 'next';
import { Suspense } from 'react';
import { QuestionList } from '@/app/tests/[topic]/_features/QuestionList';
import { TOPICS } from '@/app/tests/_lib/topics';

export const metadata: Metadata = {
  title: 'Сэдвийн асуултууд',
  description: 'Сэдвийн бүх асуулт: аль нэгийг сонгоод тестээ тэндээс эхлүүлнэ.',
};

// 24 сэдэв бүрийн жагсаалтыг build дээр бэлдэнэ
export function generateStaticParams() {
  return TOPICS.map((topic) => ({ topic: String(topic.id) }));
}

export default function TopicQuestionsPage({ params }: PageProps<'/tests/[topic]'>) {
  return (
    <Suspense fallback={<div className="h-dvh bg-[#0b0b0d]" />}>
      <QuestionList params={params} />
    </Suspense>
  );
}
