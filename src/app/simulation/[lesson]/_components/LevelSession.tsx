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
import { BackToChapter } from './BackToChapter';
import { DriveCanvas } from './DriveCanvas';
import { Hud } from './Hud';
import { LevelBriefing } from './LevelBriefing';
import { LevelResult } from './LevelResult';
import { LevelScene } from './LevelScene';
import { MobileDriveControls } from './MobileDriveControls';
import { ParkingAssist } from './parking/ParkingAssist';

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
  nextLocked: false,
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
  const { isMobile } = useMobileViewport();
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

  const isDriving = !drive.isBriefing && drive.status === 'driving';
  return (
    <div
      className="touch-game relative h-full w-full overflow-hidden bg-black"
      onContextMenu={(event) => event.preventDefault()}
    >
      <DriveCanvas isIdle={drive.isBriefing || drive.status !== 'driving'}>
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
      {isDriving && !showMobileUi && <Hud hud={drive.hud} />}
      {isDriving && showMobileUi && (
        <MobileDriveControls
          input={drive.input}
          hud={drive.hud}
          view={drive.view}
          hasTriangle={sim.goal?.triangleM !== undefined || sim.rules.includes('towTriangle')}
          onToggleView={drive.toggleView}
          canCruise={!sim.parking}
          onPauseChange={drive.setPaused}
        />
      )}
      {isDriving && sim.parking && (
        <ParkingAssist
          sim={sim}
          lot={sim.parking}
          sessionRef={drive.sessionRef}
          isCompact={showMobileUi}
        />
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
      <BackToChapter
        chapter={sim.chapter}
        isDriving={isDriving}
        isCompact={isDriving && showMobileUi}
        onPauseChange={drive.setPaused}
      />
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
