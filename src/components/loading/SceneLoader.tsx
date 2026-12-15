'use client';
import { useProgress } from '@react-three/drei';
import { useEffect, useState } from 'react';
import { LoadingScreen } from '@/components/LoadingScreen';
import { type LoadInput, startLoad, stageText, stepLoad } from './loadState';

const FADE_MS = 500;

const readProgress = (now: number): LoadInput => {
  const { active, loaded, total } = useProgress.getState();
  return { now, active, loaded, total };
};

/**
 * Covers a 3D scene until its models, textures and skies are loaded and a few frames are drawn,
 * then fades out. Shows once per mount; gives up after 20 s so a failed file never blocks the page.
 */
export function SceneLoader() {
  const [view, setView] = useState({ percent: 0, done: false });
  const [isGone, setIsGone] = useState(false);

  useEffect(() => {
    let state = startLoad(readProgress(performance.now()));
    let frame = 0;
    const tick = (now: number) => {
      state = stepLoad(state, readProgress(now));
      setView((current) =>
        current.percent === state.percent && current.done === state.done
          ? current
          : { percent: state.percent, done: state.done },
      );
      if (!state.done) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!view.done) return;
    const timer = window.setTimeout(() => setIsGone(true), FADE_MS);
    return () => window.clearTimeout(timer);
  }, [view.done]);

  if (isGone) return null;
  return (
    <LoadingScreen percent={view.percent} message={stageText(view.percent)} hidden={view.done} />
  );
}
