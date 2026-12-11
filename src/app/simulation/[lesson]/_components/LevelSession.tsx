'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import type { SimLevel } from '@/lib/simLevels/types';
import { useDrive } from '../_hooks/useDrive';
import { useMobileViewport } from '../_hooks/useMobileViewport';
import { recordLevelPass, type LevelPassResult } from '../_lib/levelActions';
import { levelCourse } from '../_lib/levelCourse';
import { buildMap } from '../_lib/map/buildMap';
import { routeSketch } from '../_lib/routeSketch';
import { getMobileControlMetrics } from '../_lib/mobileCockpitLayout';
import { DriveCanvas } from './DriveCanvas';
import { Hud } from './Hud';
import { LevelBriefing } from './LevelBriefing';
import { LevelResult } from './LevelResult';
import { LevelScene } from './LevelScene';
import { MobileDrivingHud } from './MobileDrivingHud';
import { PedalControls } from './PedalControls';
import { SteeringWheelControl } from './SteeringWheelControl';

type LevelSessionProps = {
  sim: SimLevel;
  levelNumber: number;
  chapterTitle: string;
  levelsInChapter: number;
};

const SAVE_FAILED: LevelPassResult = {
  saved: false,
  nextLevelId: null,
  message: 'Үр дүнг хадгалж чадсангүй. Дахин оролдоно уу.',
};

const emptySubscribe = () => () => {};

export function LevelSession({
  sim,
  levelNumber,
  chapterTitle,
  levelsInChapter,
}: LevelSessionProps) {
  const sketch = useMemo(() => routeSketch(sim), [sim]);
  const map = useMemo(() => buildMap(sim.tiles, sim.limitKmh), [sim]);
  const [saveResult, setSaveResult] = useState<LevelPassResult | null>(null);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const { isMobile, isPortrait, width, height } = useMobileViewport();
  const controlMetrics = useMemo(() => getMobileControlMetrics(width, height), [width, height]);
  const showMobileUi = mounted && isMobile;
  const drive = useDrive(
    () => levelCourse(sim),
    (timeMs) => {
      recordLevelPass({ levelNumber, timeMs })
        .then(setSaveResult)
        .catch((error: unknown) => {
          console.error('recordLevelPass failed', error);
          setSaveResult(SAVE_FAILED);
        });
    },
  );

  const retry = () => {
    drive.input.reset();
    drive.retry();
    setSaveResult(null);
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <DriveCanvas paused={drive.isPaused}>
        <LevelScene
          map={map}
          hasLight={sim.light !== undefined}
          seed={levelNumber}
          trafficCount={sim.traffic?.length ?? 0}
          walkerCount={sim.walkers?.length ?? 0}
          sessionRef={drive.sessionRef}
          input={drive.input}
          hud={drive.hud}
          view={drive.view}
        />
      </DriveCanvas>
      {!drive.isBriefing && drive.status === 'driving' && !showMobileUi && <Hud hud={drive.hud} />}
      {!drive.isBriefing && drive.status === 'driving' && showMobileUi && (
        <>
          <MobileDrivingHud
            hud={drive.hud}
            input={drive.input}
            isPortrait={isPortrait}
            isPaused={drive.isPaused}
            view={drive.view}
            onPause={drive.pause}
            onResume={drive.resume}
            onRetry={retry}
            onToggleCamera={drive.toggleView}
            onSelectDirection={drive.selectGearDirection}
          />
          {!drive.isPaused && (
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-2 px-2 sm:px-6"
              style={{
                paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
                paddingLeft: 'max(1.5rem, env(safe-area-inset-left))',
                paddingRight: 'max(1.5rem, env(safe-area-inset-right))',
              }}
            >
              <SteeringWheelControl input={drive.input} metrics={controlMetrics} />
              <PedalControls input={drive.input} metrics={controlMetrics} />
            </div>
          )}
        </>
      )}
      {drive.isBriefing && (
        <LevelBriefing
          sim={sim}
          chapterTitle={chapterTitle}
          levelsInChapter={levelsInChapter}
          sketch={sketch}
          onStart={drive.start}
        />
      )}
      {drive.status !== 'driving' && (
        <LevelResult
          sim={sim}
          chapterTitle={chapterTitle}
          isPassed={drive.status === 'passed'}
          reason={drive.finished.reason}
          timeSeconds={drive.finished.timeSeconds}
          saveResult={saveResult}
          onRetry={retry}
        />
      )}
    </div>
  );
}
