'use client';

import { useMemo, useState } from 'react';
import { useDrive } from '../_hooks/useDrive';
import { useMobileViewport } from '../_hooks/useMobileViewport';
import { recordLevelPass, type LevelPassResult } from '../_lib/levelActions';
import { scenarioCourse } from '../_lib/scenarioCourse';
import { lessonScenario } from '../_lib/scenarios';
import { drawSpeedLimit } from '../_lib/signFaces';
import { Briefing } from './Briefing';
import { DriveCanvas, type QualityChoice } from './DriveCanvas';
import { DrivingScene } from './DrivingScene';
import { Hud } from './Hud';
import { MobileDriveControls } from './MobileDriveControls';
import { MobileDrivingHud } from './MobileDrivingHud';
import { ResultPanel } from './ResultPanel';

export function DrivingSession({ lessonNumber }: { lessonNumber: number }) {
  const scenario = useMemo(() => lessonScenario(lessonNumber), [lessonNumber]);
  const drawLimit = useMemo(() => drawSpeedLimit(scenario.speedLimit), [scenario.speedLimit]);
  const [saveResult, setSaveResult] = useState<LevelPassResult | null>(null);
  const [quality, setQuality] = useState<QualityChoice>('auto');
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

  return (
    <div
      className="touch-game relative h-full w-full overflow-hidden bg-black"
      onContextMenu={(event) => event.preventDefault()}
    >
      <DriveCanvas quality={quality}>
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
        <>
          <MobileDrivingHud hud={drive.hud} speedLimit={scenario.speedLimit} />
          <MobileDriveControls
            input={drive.input}
            hud={drive.hud}
            view={drive.view}
            quality={quality}
            onToggleView={drive.toggleView}
            onQualityChange={setQuality}
          />
        </>
      )}
      {drive.isBriefing && <Briefing scenario={scenario} onStart={drive.start} />}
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
