'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import type { CoveredQuestion } from '@/lib/questionLinks';
import type { SimLevel } from '@/lib/simLevels/types';
import { useDrive } from '../_hooks/useDrive';
import { useMobileViewport } from '../_hooks/useMobileViewport';
import { recordLevelPass, type LevelPassResult } from '../_lib/levelActions';
import { levelCourse } from '../_lib/levelCourse';
import { buildLevelMap } from '../_lib/map/levelMap';
import { routeSketch } from '../_lib/routeSketch';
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
  questionId: string | null; // set when opened from a test question
  questions: CoveredQuestion[]; // the test questions this level teaches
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
  questionId,
  questions,
}: LevelSessionProps) {
  const sketch = useMemo(() => routeSketch(sim), [sim]);
  const map = useMemo(() => buildLevelMap(sim), [sim]);
  const [saveResult, setSaveResult] = useState<LevelPassResult | null>(null);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const { isMobile, isPortrait } = useMobileViewport();
  const showMobileUi = mounted && isMobile;
  const drive = useDrive(
    () => levelCourse(sim),
    (timeMs) => {
      recordLevelPass({ levelNumber, timeMs, questionId })
        .then(setSaveResult)
        .catch((error: unknown) => {
          console.error('recordLevelPass failed', error);
          setSaveResult(SAVE_FAILED);
        });
    },
  );

  const retry = () => {
    drive.input.clearTouchInput();
    drive.retry();
    setSaveResult(null);
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <DriveCanvas>
        <LevelScene
          map={map}
          sim={sim}
          seed={levelNumber}
          sessionRef={drive.sessionRef}
          input={drive.input}
          hud={drive.hud}
          view={drive.view}
        />
      </DriveCanvas>
      {!drive.isBriefing && drive.status === 'driving' && !showMobileUi && <Hud hud={drive.hud} />}
      {!drive.isBriefing && drive.status === 'driving' && showMobileUi && (
        <>
          <MobileDrivingHud hud={drive.hud} isPortrait={isPortrait} />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-4 px-4 pb-4 sm:px-6 sm:pb-6"
            style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
          >
            <SteeringWheelControl input={drive.input} />
            <PedalControls input={drive.input} />
          </div>
        </>
      )}
      {drive.isBriefing && (
        <LevelBriefing
          sim={sim}
          chapterTitle={chapterTitle}
          levelsInChapter={levelsInChapter}
          sketch={sketch}
          questions={questions}
          onStart={drive.start}
        />
      )}
      {drive.status !== 'driving' && (
        <LevelResult
          sim={sim}
          questions={questions}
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
