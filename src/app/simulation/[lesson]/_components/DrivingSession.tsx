'use client';

import { useMemo, useState } from 'react';
import { useDrive } from '../_hooks/useDrive';
import { useMobileViewport } from '../_hooks/useMobileViewport';
import { recordLevelPass, type LevelPassResult } from '../_lib/levelActions';
import { scenarioCourse } from '../_lib/scenarioCourse';
import { lessonScenario } from '../_lib/scenarios';
import { drawSpeedLimit } from '../_lib/signFaces';
import { Briefing } from './Briefing';
import { BackToChapter } from './BackToChapter';
import { DriveCanvas } from './DriveCanvas';
import { DrivingScene } from './DrivingScene';
import { Hud } from './Hud';
import { MobileDriveControls } from './MobileDriveControls';
import { ResultPanel } from './ResultPanel';

export function DrivingSession({ lessonNumber }: { lessonNumber: number }) {
  const scenario = useMemo(() => lessonScenario(lessonNumber), [lessonNumber]);
  const drawLimit = useMemo(() => drawSpeedLimit(scenario.speedLimit), [scenario.speedLimit]);
  const [saveResult, setSaveResult] = useState<LevelPassResult | null>(null);
  const { isMobile } = useMobileViewport();
  const drive = useDrive(
    () => scenarioCourse(scenario),
    (timeMs) => {
      recordLevelPass({ levelNumber: lessonNumber, timeMs })
        .then(setSaveResult)
        .catch((error: unknown) => {
          console.error('recordLevelPass failed', error);
          setSaveResult({
            saved: false,
            nextLevelId: null,
            nextLocked: false,
            message: 'Үр дүнг хадгалж чадсангүй. Дахин оролдоно уу.',
          });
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
        <DrivingScene
          scenario={scenario}
          sessionRef={drive.sessionRef}
          input={drive.input}
          hud={drive.hud}
          drawLimit={drawLimit}
          view={drive.view}
        />
      </DriveCanvas>
      {!drive.isBriefing && drive.status === 'driving' && !isMobile && (
        <Hud hud={drive.hud} speedLimit={scenario.speedLimit} />
      )}
      {!drive.isBriefing && drive.status === 'driving' && isMobile && (
        <MobileDriveControls
          input={drive.input}
          hud={drive.hud}
          view={drive.view}
          speedLimit={scenario.speedLimit}
          onToggleView={drive.toggleView}
          onPauseChange={drive.setPaused}
        />
      )}
      {drive.isBriefing && <Briefing scenario={scenario} onStart={drive.start} />}
      <BackToChapter
        chapter={0}
        isDriving={isDriving}
        isCompact={isDriving && isMobile}
        onPauseChange={drive.setPaused}
      />
      {drive.status !== 'driving' && (
        <ResultPanel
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
