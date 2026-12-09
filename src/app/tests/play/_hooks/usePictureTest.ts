import { useEffect, useRef, useState } from 'react';
import { createStage, type Stage } from '@/app/tests/play/_lib/stage';
import { hasScene, type Question } from '@/app/tests/_lib/types';

const TEST_SECONDS = 20 * 60;

// Тестийн явц: аль асуулт, юу сонгосон, хэдэн зөв. 3D үзэгдлийг canvas дээр удирдана
export function usePictureTest(questions: Question[], startIndex = 0) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<Stage | null>(null);
  const [index, setIndex] = useState(startIndex);
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  // results[i] — i дугаар асуултад зөв хариулсан эсэх (хариулаагүй бол undefined)
  const [results, setResults] = useState<(boolean | undefined)[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const secondsLeft = Math.max(0, TEST_SECONDS - elapsed);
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

  // Шалгалтын цаг: дуустал секунд тутам нэмнэ
  useEffect(() => {
    if (isOver) return;
    const timer = setInterval(() => setElapsed((seconds) => seconds + 1), 1000);
    return () => clearInterval(timer);
  }, [isOver]);

  useEffect(() => {
    const current = questions[index];
    if (hasScene(current)) stageRef.current?.load(current);
  }, [questions, index, round]);

  const pickOption = (option: number) => {
    if (picked !== null) return;
    setPicked(option);
    setResults((previous) => {
      const next = [...previous];
      next[index] = option === question.answer;
      return next;
    });
    stageRef.current?.setPhase('answer');
  };

  const replayAnswer = () => stageRef.current?.setPhase('answer');

  const goNext = () => {
    if (index === questions.length - 1) {
      setIsFinished(true);
      return;
    }
    setPicked(null);
    setIndex(index + 1);
  };

  const restart = () => {
    setPicked(null);
    setResults([]);
    setIsFinished(false);
    setElapsed(0);
    setIndex(startIndex);
    setRound(round + 1);
  };

  const finish = () => setIsFinished(true);

  return {
    canvasRef,
    secondsLeft,
    question,
    index,
    total: questions.length,
    picked,
    results,
    isOver,
    pickOption,
    replayAnswer,
    goNext,
    restart,
    finish,
  };
}
