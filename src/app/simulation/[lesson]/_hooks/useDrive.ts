'use client';
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from 'react';
import type { CameraView } from '../_lib/carLayout';
import type { Course } from '../_lib/course';
import { createHudStore, START_HUD } from '../_lib/hudStore';
import { createSession, shiftDirection } from '../_lib/session';
import { useDrivingInput } from './useDrivingInput';
import { useEngineSound } from './useEngineSound';

/**
 * Everything one drive needs besides its 3D scene: the session, HUD store, input, briefing and
 * result state, camera view (C toggles cockpit/chase) and engine sound. Every level type uses it.
 * `makeCourse` runs again on retry, so a course may keep its own per-attempt state.
 */
export function useDrive<C extends Course>(
  makeCourse: () => C,
  onPassed: (timeMs: number) => void,
) {
  const [firstSession] = useState(() => createSession(makeCourse()));
  const sessionRef = useRef(firstSession);
  const [hud] = useState(createHudStore);
  const input = useDrivingInput();
  const [isBriefing, setIsBriefing] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [view, setView] = useState<CameraView>('cockpit');
  const status = useSyncExternalStore(
    hud.subscribe,
    () => hud.get().status,
    () => 'driving',
  );
  const finished = useSyncExternalStore(hud.subscribe, hud.get, () => START_HUD);
  useEngineSound(sessionRef, !isBriefing && status === 'driving' && !isPaused);

  useEffect(() => {
    const switchView = (event: KeyboardEvent) => {
      if (event.code !== 'KeyC' || event.repeat) return;
      setView((current) => (current === 'cockpit' ? 'chase' : 'cockpit'));
    };
    window.addEventListener('keydown', switchView);
    return () => window.removeEventListener('keydown', switchView);
  }, []);

  const reportPass = useEffectEvent(() => {
    onPassed(Math.round(sessionRef.current.time * 1000));
  });
  useEffect(() => {
    if (status === 'passed') reportPass();
  }, [status]);

  useEffect(() => {
    if (status === 'driving') return;
    sessionRef.current.running = false;
    input.reset();
  }, [input, status]);

  const toggleView = () => {
    setView((current) => (current === 'cockpit' ? 'chase' : 'cockpit'));
  };

  const selectGearDirection = (reverse: boolean) => {
    if (Math.abs(sessionRef.current.car.vLong) > 0.3) return;
    shiftDirection(sessionRef.current, reverse);
  };

  const start = () => {
    input.reset();
    sessionRef.current.running = true;
    setIsPaused(false);
    setIsBriefing(false);
  };

  const pause = () => {
    input.reset();
    sessionRef.current.running = false;
    setIsPaused(true);
  };

  const resume = () => {
    input.reset();
    sessionRef.current.running = true;
    setIsPaused(false);
  };

  const retry = () => {
    input.reset();
    sessionRef.current = createSession(makeCourse());
    hud.set(START_HUD);
    setIsPaused(false);
    setIsBriefing(true);
  };

  return {
    sessionRef,
    hud,
    input,
    status,
    finished,
    isBriefing,
    isPaused,
    view,
    start,
    pause,
    resume,
    toggleView,
    selectGearDirection,
    retry,
  };
}
