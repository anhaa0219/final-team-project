import { QUESTIONS } from '@/lib/questions/questions';
import type { Question } from '@/lib/questions/types';

export type Topic = { id: number; title: string };

// ЗХД-ийн цахим шалгалтын «Ерөнхий тестийн сэдэв» жагсаалт (шалгалтын апп дээрх дарааллаар)
export const TOPICS: Topic[] = [
  { id: 1, title: 'Нэр томьёо ба тодорхойлолт' },
  { id: 2, title: 'Механикжсан тээврийн хэрэгслийн ангилал' },
  { id: 3, title: 'Жолоочийн үүрэг' },
  { id: 4, title: 'Тусгай дуут болон гэрлэн дохио ажиллуулсан тээврийн хэрэгслийн хөдөлгөөн' },
  { id: 5, title: 'Замын тэмдэг' },
  { id: 6, title: 'Замын тэмдэглэл' },
  { id: 7, title: 'Замын хөдөлгөөн зохицуулах дохио' },
  { id: 8, title: 'Анхааруулах дохио ба таних тэмдэг' },
  { id: 9, title: 'Хөдөлгөөн эхлэх болон чиг өөрчлөх' },
  { id: 10, title: 'Тээврийн хэрэгсэл байрлан явах' },
  { id: 11, title: 'Тээврийн хэрэгслийн хурд' },
  { id: 12, title: 'Гүйцэж түрүүлэх ба гүйцэх' },
  { id: 13, title: 'Түр ба удаан зогсох' },
  { id: 14, title: 'Уулзвар нэвтрэх' },
  { id: 15, title: 'Явган хүний гарц нэвтрэх' },
  { id: 16, title: 'Төмөр замын гарам нэвтрэх' },
  { id: 17, title: 'Гадна талын гэрэлтүүлэх хэрэгслийг хэрэглэх' },
  { id: 18, title: 'Хорооллын доторх хөдөлгөөн' },
  { id: 19, title: 'Тууш замын хөдөлгөөн' },
  { id: 20, title: 'Механикжсан тээврийн хэрэгслийг чирэх' },
  { id: 21, title: 'Хүн ба ачаа тээвэрлэх' },
  { id: 22, title: 'Тээврийн хэрэгслийн эвдрэл, гэмтэл, техникийн зөрчил' },
  { id: 23, title: 'Тээврийн хэрэгслийг аюулгүй жолоодох онол' },
  { id: 24, title: 'Эмнэлгийн анхны тусламж' },
];

// Үнэгүй сэдэв: 800 асуултын эхний 20. Бусад сэдэв, ерөнхий болон шалгалтын тест төлбөртэй
export const FREE_TOPIC_ID = 1;

export function isFreeTopic(topicId: number | null): boolean {
  return topicId === FREE_TOPIC_ID;
}

export const GENERAL_TEST_TITLE = 'Ерөнхий тестийн шалгалт';

export function questionsForTopic(topicId: number): Question[] {
  return QUESTIONS.filter((question) => question.topic === topicId);
}

// URL-ийн ?topic=... утгыг шалгаж, тухайн сэдвийн асуултуудыг буцаана. Буруу бол ерөнхий тест
export function resolveTopic(raw: string | string[] | undefined) {
  const topic = TOPICS.find((item) => String(item.id) === raw);
  const questions = topic ? questionsForTopic(topic.id) : [];
  if (!topic || questions.length === 0) {
    return { title: GENERAL_TEST_TITLE, questions: QUESTIONS, topicId: null };
  }
  return { title: topic.title, questions, topicId: topic.id };
}
