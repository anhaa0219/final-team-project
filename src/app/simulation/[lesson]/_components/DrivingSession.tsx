'use client';
import { PerformanceMonitor } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useDrivingInput } from '../_hooks/useDrivingInput';
import { useEngineSound } from '../_hooks/useEngineSound';
import { recordPass, type PassResult } from '../_lib/actions';
import type { CameraView } from '../_lib/carLayout';
import { createHudStore, START_HUD } from '../_lib/hudStore';
import { lessonScenario } from '../_lib/scenarios';
import { createSession } from '../_lib/session';
import { drawSpeedLimit } from '../_lib/signFaces';
import { Briefing } from './Briefing';
import { DrivingScene } from './DrivingScene';
import { Hud } from './Hud';
import { ResultPanel } from './ResultPanel';

export function DrivingSession({ lessonNumber }: { lessonNumber: number }) {
  const scenario = useMemo(() => lessonScenario(lessonNumber), [lessonNumber]);
  const drawLimit = useMemo(() => drawSpeedLimit(scenario.speedLimit), [scenario.speedLimit]);
  const sessionRef = useRef(createSession(scenario));
  const [hud] = useState(createHudStore);
  const input = useDrivingInput();
  const [isBriefing, setIsBriefing] = useState(true);
  const [saveResult, setSaveResult] = useState<PassResult | null>(null);
  const [quality, setQuality] = useState(2); // 0 low · 1 medium · 2 high, adjusted by measured FPS
  const [view, setView] = useState<CameraView>('cockpit');
  const status = useSyncExternalStore(
    hud.subscribe,
    () => hud.get().status,
    () => 'driving',
  );
  const finished = useSyncExternalStore(hud.subscribe, hud.get, () => START_HUD);
  useEngineSound(sessionRef, !isBriefing && status === 'driving');

  useEffect(() => {
    const switchView = (event: KeyboardEvent) => {
      if (event.code !== 'KeyC' || event.repeat) return;
      setView((current) => (current === 'cockpit' ? 'chase' : 'cockpit'));
    };
    window.addEventListener('keydown', switchView);
    return () => window.removeEventListener('keydown', switchView);
  }, []);

  useEffect(() => {
    if (status !== 'passed') return;
    const timeMs = Math.round(sessionRef.current.time * 1000);
    recordPass({ lessonNumber, timeMs })
      .then(setSaveResult)
      .catch((error: unknown) => {
        console.error('recordPass failed', error);
        setSaveResult({
          saved: false,
          nextLesson: null,
          message: 'Хадгалж чадсангүй. Дахин оролдоно уу.',
        });
      });
  }, [status, lessonNumber]);

  const start = () => {
    sessionRef.current.running = true;
    setIsBriefing(false);
  };

  const retry = () => {
    sessionRef.current = createSession(scenario);
    hud.set(START_HUD);
    setSaveResult(null);
    setIsBriefing(true);
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <Canvas
        shadows={quality === 2 ? 'percentage' : false}
        dpr={[0.5, 0.75, 1][quality]}
        gl={{ antialias: quality > 0, powerPreference: 'high-performance' }}
      >
        <PerformanceMonitor
          bounds={() => [40, 58]}
          onDecline={() => setQuality((level) => Math.max(0, level - 1))}
          onIncline={() => setQuality((level) => Math.min(2, level + 1))}
        />
        <DrivingScene
          scenario={scenario}
          sessionRef={sessionRef}
          input={input}
          hud={hud}
          drawLimit={drawLimit}
          view={view}
        />
      </Canvas>
      {!isBriefing && status === 'driving' && <Hud hud={hud} speedLimit={scenario.speedLimit} />}
      {isBriefing && <Briefing scenario={scenario} onStart={start} />}
      {status !== 'driving' && (
        <ResultPanel
          isPassed={status === 'passed'}
          reason={finished.reason}
          timeSeconds={finished.timeSeconds}
          saveResult={saveResult}
          onRetry={retry}
        />
      )}
    </div>
  );
}
