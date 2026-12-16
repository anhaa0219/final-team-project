'use client';
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { markFreeDriveSeen } from '@/lib/freeDrive';
import { useDrive } from '../../_hooks/useDrive';
import { useMobileViewport } from '../../_hooks/useMobileViewport';
import { FREE_CITY } from '../../_lib/free/city';
import { freeCourse } from '../../_lib/free/freeCourse';
import { createFreeStore, FREE_START } from '../../_lib/free/freeStore';
import { buildLevelMap } from '../../_lib/map/levelMap';
import { DriveCanvas } from '../DriveCanvas';
import { Hud } from '../Hud';
import { LevelScene } from '../LevelScene';
import { MobileDriveControls } from '../MobileDriveControls';
import { FreeBriefing } from './FreeBriefing';
import { FreeOverlay } from './FreeOverlay';
import { FreeResult } from './FreeResult';
import { FreeStars } from './FreeStars';

const CITY_SEED = 7;
const emptySubscribe = () => () => {};
const ignorePass = () => {}; // the free drive is never passed

/** Roam the city, pick up stars, learn from mistakes; ends only when the driver says so. */
export function FreeDriveSession() {
  const map = useMemo(() => buildLevelMap(FREE_CITY), []);
  const [store] = useState(createFreeStore);
  const [isNight, setIsNight] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const sim = useMemo(() => ({ ...FREE_CITY, night: isNight }), [isNight]);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const { isMobile } = useMobileViewport();
  const showMobileUi = mounted && isMobile;
  const drive = useDrive(() => freeCourse(store), ignorePass);
  const free = useSyncExternalStore(store.subscribe, store.get, () => FREE_START);
  const { setPaused, input } = drive;
  const isDriving = !drive.isBriefing && !isFinished;

  const begin = () => {
    markFreeDriveSeen();
    if (isNight) input.pressCabinKey('lights'); // a first drive at night starts with the lights on
    drive.start();
  };
  const finish = () => {
    input.clearTouchInput();
    setPaused(true);
    setIsFinished(true);
  };
  const resume = () => {
    setPaused(false);
    setIsFinished(false);
  };
  const restart = () => {
    input.clearTouchInput();
    drive.retry();
    setIsFinished(false);
  };

  useEffect(() => {
    if (drive.isBriefing) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.repeat || event.defaultPrevented) return;
      setPaused(!isFinished);
      setIsFinished(!isFinished);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div
      className="touch-game relative h-full w-full overflow-hidden bg-black"
      onContextMenu={(event) => event.preventDefault()}
    >
      <DriveCanvas isIdle={!isDriving}>
        <LevelScene
          map={map}
          sim={sim}
          seed={CITY_SEED}
          sessionRef={drive.sessionRef}
          input={input}
          hud={drive.hud}
          view={drive.view}
        />
        <FreeStars store={store} />
      </DriveCanvas>
      {isDriving && !showMobileUi && <Hud hud={drive.hud} />}
      {isDriving && showMobileUi && (
        <MobileDriveControls
          input={input}
          hud={drive.hud}
          view={drive.view}
          onToggleView={drive.toggleView}
        />
      )}
      {isDriving && (
        <FreeOverlay
          map={map}
          store={store}
          sessionRef={drive.sessionRef}
          isMobile={showMobileUi}
          onFinish={finish}
        />
      )}
      {drive.isBriefing && (
        <FreeBriefing isNight={isNight} onNightChange={setIsNight} onStart={begin} />
      )}
      {isFinished && <FreeResult free={free} onContinue={resume} onRestart={restart} />}
    </div>
  );
}
