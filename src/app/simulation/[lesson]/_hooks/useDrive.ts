'use client';
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from 'react';
import type { CameraView } from '../_lib/carLayout';
import type { Course } from '../_lib/course';
import { createHudStore, START_HUD } from '../_lib/hudStore';
import { createSession } from '../_lib/session';
import { useDrivingInput } from './useDrivingInput';
import { useEngineSound } from './useEngineSound';
import { useMobileViewport } from './useMobileViewport';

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
  const [view, setView] = useState<CameraView>('cockpit');
  const hasPickedView = useRef(false); // the player switched the camera: keep their choice
  const { isMobile, isPortrait } = useMobileViewport();
  const status = useSyncExternalStore(
    hud.subscribe,
    () => hud.get().status,
    () => 'driving',
  );
  const finished = useSyncExternalStore(hud.subscribe, hud.get, () => START_HUD);
  useEngineSound(sessionRef, !isBriefing && status === 'driving', view);

  const toggleView = () => {
    hasPickedView.current = true;
    setView((current) => (current === 'cockpit' ? 'chase' : 'cockpit'));
  };

  useEffect(() => {
    const switchView = (event: KeyboardEvent) => {
      if (event.code !== 'KeyC' || event.repeat) return;
      hasPickedView.current = true;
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

  const start = () => {
    sessionRef.current.running = true;
    // An upright phone sees the road best from behind the car: in the cockpit the roof and the
    // dashboard fill most of its tall screen. The camera button still switches.
    if (isMobile && isPortrait && !hasPickedView.current) setView('chase');
    setIsBriefing(false);
  };

  // "Гарах уу?" stops the clock and the car; closing it carries on from the same moment.
  const setPaused = (isPaused: boolean) => {
    const session = sessionRef.current;
    if (isBriefing || session.verdict.status !== 'driving') return;
    session.running = !isPaused;
  };

  const retry = () => {
    sessionRef.current = createSession(makeCourse());
    hud.set(START_HUD);
    setIsBriefing(true);
  };

  return {
    sessionRef,
    hud,
    input,
    status,
    finished,
    isBriefing,
    view,
    toggleView,
    start,
    retry,
    setPaused,
  };
}
