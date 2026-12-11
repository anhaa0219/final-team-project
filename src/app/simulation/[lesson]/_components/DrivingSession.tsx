'use client';

import { useMemo, useState } from 'react';
import { useDrive } from '../_hooks/useDrive';
import { useMobileViewport } from '../_hooks/useMobileViewport';
import { recordLevelPass, type LevelPassResult } from '../_lib/levelActions';
import { scenarioCourse } from '../_lib/scenarioCourse';
import { lessonScenario } from '../_lib/scenarios';
import { drawSpeedLimit } from '../_lib/signFaces';
import { getMobileControlMetrics } from '../_lib/mobileCockpitLayout';
import { Briefing } from './Briefing';
import { DriveCanvas } from './DriveCanvas';
import { DrivingScene } from './DrivingScene';
import { Hud } from './Hud';
import { MobileDrivingHud } from './MobileDrivingHud';
import { PedalControls } from './PedalControls';
import { ResultPanel } from './ResultPanel';
import { SteeringWheelControl } from './SteeringWheelControl';

export function DrivingSession({ lessonNumber }: { lessonNumber: number }) {
  const scenario = useMemo(() => lessonScenario(lessonNumber), [lessonNumber]);
  const drawLimit = useMemo(() => drawSpeedLimit(scenario.speedLimit), [scenario.speedLimit]);
  const [saveResult, setSaveResult] = useState<LevelPassResult | null>(null);
  const { isMobile, isPortrait, width, height } = useMobileViewport();
  const controlMetrics = useMemo(() => getMobileControlMetrics(width, height), [width, height]);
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
    drive.input.reset();
    drive.retry();
    setSaveResult(null);
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <DriveCanvas paused={drive.isPaused}>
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
          <MobileDrivingHud
            hud={drive.hud}
            input={drive.input}
            speedLimit={scenario.speedLimit}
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
