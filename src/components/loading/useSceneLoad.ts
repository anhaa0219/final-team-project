'use client';
import { useProgress } from '@react-three/drei';
import { useEffect, useState } from 'react';
import { type LoadInput, startLoad, stepLoad } from './loadState';

const readProgress = (now: number): LoadInput => {
  const { active, loaded, total } = useProgress.getState();
  return { now, active, loaded, total };
};

/**
 * Watches this mount's 3D loading: `percent` (0–100) and `done` once the models, textures and
 * skies are loaded and a few frames are drawn. Done after 20 s at most: a failed file never blocks.
 */
export function useSceneLoad() {
  const [view, setView] = useState({ percent: 0, done: false });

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

  return view;
}
