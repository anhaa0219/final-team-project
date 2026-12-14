import { describe, expect, it } from 'vitest';
import { levelById, levelForQuestion } from '@/lib/levels';
import { QUESTIONS } from '@/lib/questions/questions';
import { SIM_LEVELS } from '@/lib/simLevels';
import { coveredQuestions, questionSimLinks } from './questionLinks';

describe('coveredQuestions', () => {
  it('gives the text, right answer and explanation of each question a level teaches', () => {
    const sim = { ...SIM_LEVELS[0], questions: ['14.11', '9.39'] };
    const covered = coveredQuestions(sim);
    expect(covered.map((q) => q.id)).toEqual(['14.11', '9.39']);
    const bank = QUESTIONS.find((q) => q.id === 'q14.11')!;
    expect(covered[0]).toEqual({
      id: '14.11',
      text: bank.question,
      answer: bank.options[bank.answer],
      explanation: bank.explanation,
    });
  });

  it('is empty for a level without test questions', () => {
    expect(coveredQuestions({ ...SIM_LEVELS[0], questions: undefined })).toEqual([]);
  });
});

describe('questionSimLinks', () => {
  it('links a bank question to its level, opened from that question', () => {
    const level = levelById('14.3')!;
    const links = questionSimLinks(QUESTIONS, (id) => (id === '14.11' ? level : null));
    expect(links).toEqual({ 'q14.11': '/simulation/14.3?q=14.11' });
  });

  it('skips hand-made questions and questions no level teaches', () => {
    const links = questionSimLinks(QUESTIONS, () => levelById('14.3'));
    const handmade = QUESTIONS.filter((q) => !/^q\d+\.\d+$/.test(q.id));
    expect(handmade.length).toBeGreaterThan(0);
    for (const q of handmade) expect(links[q.id]).toBeUndefined();
    expect(questionSimLinks(QUESTIONS, () => null)).toEqual({});
  });

  it('uses the real level catalogue by default', () => {
    for (const [questionId, href] of Object.entries(questionSimLinks(QUESTIONS))) {
      const bankId = questionId.slice(1);
      expect(href).toBe(`/simulation/${levelForQuestion(bankId)!.id}?q=${bankId}`);
    }
  });
});
