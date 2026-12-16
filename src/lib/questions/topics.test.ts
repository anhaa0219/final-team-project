import { describe, expect, it } from 'vitest';
import { QUESTIONS } from './questions';
import { isFreeTopic, questionsForTopic, resolveTopic, TOPICS } from './topics';

describe('free topic', () => {
  it('is exactly the first 20 of the 800 questions', () => {
    const free = TOPICS.filter((topic) => isFreeTopic(topic.id));
    const questions = free.flatMap((topic) => questionsForTopic(topic.id));
    expect(questions).toHaveLength(20);
    expect(questions).toEqual(QUESTIONS.slice(0, 20));
  });

  it('stays locked for every address that is not that topic', () => {
    for (const raw of [undefined, '', '2', '24', '99', '01', '1 ', 'random', ['1'], ['1', '2']]) {
      expect(isFreeTopic(resolveTopic(raw).topicId)).toBe(false);
    }
    expect(isFreeTopic(resolveTopic('1').topicId)).toBe(true);
  });
});
