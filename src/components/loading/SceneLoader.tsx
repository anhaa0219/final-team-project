'use client';
import { useEffect, useState } from 'react';
import { LoadingScreen } from '@/components/LoadingScreen';
import { stageText } from './loadState';
import { useSceneLoad } from './useSceneLoad';

const FADE_MS = 500;

/**
 * Covers a 3D scene until its models, textures and skies are loaded and a few frames are drawn,
 * then fades out. Shows once per mount; gives up after 20 s so a failed file never blocks the page.
 */
export function SceneLoader() {
  const view = useSceneLoad();
  const [isGone, setIsGone] = useState(false);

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
