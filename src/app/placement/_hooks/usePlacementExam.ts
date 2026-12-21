import { useEffect, useRef, useState } from 'react';
import { hasScene, type Question } from '@/lib/questions/types';
import { createStage, type Stage } from '@/lib/test/stage';

const EXAM_SECONDS = 20 * 60;

/**
 * Exam mode: one pick per question and straight on to the next, no right/wrong shown. Over after
 * the last pick or when the 20 minutes run out (unanswered questions stay null = wrong).
 */
export function usePlacementExam(questions: Question[]) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<Stage | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [isFinished, setIsFinished] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const secondsLeft = Math.max(0, EXAM_SECONDS - elapsed);
  const isOver = isFinished || secondsLeft === 0;
  const question = questions[index];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const stage = createStage(canvas);
    stageRef.current = stage;
    return () => {
      stage.dispose();
      stageRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (isOver) return;
    const timer = setInterval(() => setElapsed((seconds) => seconds + 1), 1000);
    return () => clearInterval(timer);
  }, [isOver]);

  useEffect(() => {
    const current = questions[index];
    if (hasScene(current)) stageRef.current?.load(current);
  }, [questions, index]);

  const pickOption = (option: number) => {
    if (isOver) return;
    setAnswers((previous) => previous.map((answer, i) => (i === index ? option : answer)));
    if (index === questions.length - 1) {
      setIsFinished(true);
      return;
    }
    setIndex(index + 1);
  };

  return {
    canvasRef,
    secondsLeft,
    question,
    index,
    total: questions.length,
    answers,
    isOver,
    pickOption,
  };
}
