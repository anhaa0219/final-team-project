import { describe, expect, it } from 'vitest';
import { QUESTIONS } from '@/lib/questions/questions';

// Хууль, дүрмийн эх бичвэртэй тулгаж шалгасан сэдвүүд. Шинэ сэдэв шалгах бүрдээ энд нэмнэ
const REVIEWED_TOPICS = [1, 2, 3];
const reviewed = QUESTIONS.filter((question) => REVIEWED_TOPICS.includes(question.topic));

function correctOption(id: string) {
  const question = QUESTIONS.find((item) => item.id === id);
  return question?.options[question.answer];
}

describe('reviewed topics', () => {
  it('cite a clause of the rules for every answer', () => {
    expect(reviewed).toHaveLength(70);
    for (const question of reviewed) expect(question.rule, question.id).toMatch(/^\d+(\.\d+)+$/);
  });

  it('point every answer at an existing, unique option', () => {
    for (const question of reviewed) {
      expect(question.options[question.answer], question.id).toBeTruthy();
      expect(new Set(question.options).size, question.id).toBe(question.options.length);
    }
  });

  it('keep the answers that were wrong before the review', () => {
    expect(correctOption('q2.2')).toBe('18 нас'); // ЗХД 2.3
    expect(correctOption('q2.16')).toBe('«DE»'); // ЗХД 2.1: угсраа автобус
  });
});
