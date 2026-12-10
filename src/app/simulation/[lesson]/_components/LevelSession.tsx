'use client';
import { useMemo, useState } from 'react';
import { levelById } from '@/lib/levels';
import { useDrive } from '../_hooks/useDrive';
import { recordLevelPass, type LevelPassResult } from '../_lib/levelActions';
import { levelCourse } from '../_lib/levelCourse';
import { buildMap } from '../_lib/map/buildMap';
import { routeSketch } from '../_lib/routeSketch';
import { DriveCanvas } from './DriveCanvas';
import { Hud } from './Hud';
import { LevelBriefing } from './LevelBriefing';
import { LevelResult } from './LevelResult';
import { LevelScene } from './LevelScene';

type LevelSessionProps = { levelId: string; chapterTitle: string; levelsInChapter: number };

const SAVE_FAILED: LevelPassResult = {
  saved: false,
  nextLevelId: null,
  message: 'Хадгалж чадсангүй. Дахин оролдоно уу.',
};

/** One chapter level: briefing, the 3D drive judged by the level's rules, then the result. */
export function LevelSession({ levelId, chapterTitle, levelsInChapter }: LevelSessionProps) {
  const level = useMemo(() => levelById(levelId), [levelId]);
  const sim = level?.sim;
  if (!level || !sim) throw new Error(`Unknown drive level ${levelId}`);
  const sketch = useMemo(() => routeSketch(sim), [sim]);
  const map = useMemo(() => buildMap(sim.tiles, sim.limitKmh), [sim]);
  const [saveResult, setSaveResult] = useState<LevelPassResult | null>(null);
  const drive = useDrive(
    () => levelCourse(sim),
    (timeMs) => {
      recordLevelPass({ levelNumber: level.number, timeMs })
        .then(setSaveResult)
        .catch((error: unknown) => {
          console.error('recordLevelPass failed', error);
          setSaveResult(SAVE_FAILED);
        });
    },
  );

  const retry = () => {
    drive.retry();
    setSaveResult(null);
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <DriveCanvas>
        <LevelScene
          map={map}
          seed={level.number}
          trafficCount={sim.traffic?.length ?? 0}
          walkerCount={sim.walkers?.length ?? 0}
          sessionRef={drive.sessionRef}
          input={drive.input}
          hud={drive.hud}
          view={drive.view}
        />
      </DriveCanvas>
      {!drive.isBriefing && drive.status === 'driving' && <Hud hud={drive.hud} />}
      {drive.isBriefing && (
        <LevelBriefing
          level={level}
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
