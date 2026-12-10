'use client';
import { Suspense, type RefObject } from 'react';
import type { InputReader } from '../_hooks/useDrivingInput';
import type { CameraView } from '../_lib/carLayout';
import { SIDEWALK_X } from '../_lib/cityStretch';
import type { HudStore } from '../_lib/hudStore';
import { drawCrossing, drawSpeedLimit, drawStop } from '../_lib/signFaces';
import type { Scenario } from '../_lib/scenarios';
import type { ScenarioCourse } from '../_lib/scenarioCourse';
import type { Session } from '../_lib/session';
import { CityBackdrop } from './CityBackdrop';
import { CitySky } from './CitySky';
import { OncomingTraffic } from './OncomingTraffic';
import { Pedestrian } from './Pedestrian';
import { PlayerCar } from './PlayerCar';
import { Road } from './Road';
import { RoadSign } from './RoadSign';
import { TrafficLight } from './TrafficLight';

type DrivingSceneProps = {
  scenario: Scenario;
  sessionRef: RefObject<Session<ScenarioCourse>>;
  input: InputReader;
  hud: HudStore;
  drawLimit: ReturnType<typeof drawSpeedLimit>;
  view: CameraView;
};

export function DrivingScene({
  scenario,
  sessionRef,
  input,
  hud,
  drawLimit,
  view,
}: DrivingSceneProps) {
  const signX = SIDEWALK_X;
  return (
    <>
      <CitySky seed={scenario.lessonNumber} />
      <PlayerCar sessionRef={sessionRef} input={input} hud={hud} view={view} />
      <Suspense fallback={null}>
        <Road scenario={scenario} />
      </Suspense>
      <Suspense fallback={null}>
        <CityBackdrop roadLength={scenario.roadLength} seed={scenario.lessonNumber} />
      </Suspense>
      <RoadSign position={[signX, 0, -18]} draw={drawLimit} />
      {scenario.template === 'stop-sign' && (
        <RoadSign position={[signX, 0, scenario.lineZ + 1]} draw={drawStop} />
      )}
      {scenario.template === 'pedestrian' && (
        <>
          <RoadSign position={[signX, 0, scenario.lineZ]} draw={drawCrossing} />
          <Pedestrian sessionRef={sessionRef} scenario={scenario} />
        </>
      )}
      {scenario.template === 'traffic-light' && (
        <TrafficLight sessionRef={sessionRef} scenario={scenario} z={scenario.lineZ - 0.5} />
      )}
      <OncomingTraffic sessionRef={sessionRef} scenario={scenario} count={scenario.oncomingCars} />
    </>
  );
}
