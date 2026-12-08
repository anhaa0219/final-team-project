'use client';
import { Suspense, type RefObject } from 'react';
import { RoadsideFurniture } from '@/components/scene/RoadsideFurniture';
import { SkyAndSun } from '@/components/scene/SkyAndSun';
import { SteppeScatter } from '@/components/scene/SteppeScatter';
import { Terrain } from '@/components/scene/Terrain';
import type { InputReader } from '../_hooks/useDrivingInput';
import type { CameraView } from '../_lib/carLayout';
import type { HudStore } from '../_lib/hudStore';
import { drawCrossing, drawSpeedLimit, drawStop } from '../_lib/signFaces';
import type { Scenario } from '../_lib/scenarios';
import type { Session } from '../_lib/session';
import { OncomingTraffic } from './OncomingTraffic';
import { Pedestrian } from './Pedestrian';
import { PlayerCar } from './PlayerCar';
import { Road } from './Road';
import { RoadSign } from './RoadSign';
import { TrafficLight } from './TrafficLight';

type DrivingSceneProps = {
  scenario: Scenario;
  sessionRef: RefObject<Session>;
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
  const signX = 4.6;
  return (
    <>
      <Suspense fallback={null}>
        <SkyAndSun />
      </Suspense>
      <PlayerCar sessionRef={sessionRef} input={input} hud={hud} view={view} />
      <Suspense fallback={null}>
        <Road scenario={scenario} />
        <Terrain
          width={900}
          length={scenario.roadLength + 1100}
          centreZ={-scenario.roadLength / 2}
        />
      </Suspense>
      <SteppeScatter
        fromZ={150}
        toZ={-scenario.roadLength - 300}
        seed={scenario.lessonNumber + 3}
      />
      <RoadsideFurniture fromZ={120} toZ={-scenario.roadLength - 120} roadHalfWidth={3.5} />
      <RoadSign position={[signX, 0, -18]} draw={drawLimit} />
      {scenario.template === 'stop-sign' && (
        <RoadSign position={[signX, 0, scenario.lineZ + 1]} draw={drawStop} />
      )}
      {scenario.template === 'pedestrian' && (
        <>
          <RoadSign position={[signX, 0, scenario.lineZ]} draw={drawCrossing} />
          <Pedestrian sessionRef={sessionRef} />
        </>
      )}
      {scenario.template === 'traffic-light' && (
        <TrafficLight sessionRef={sessionRef} z={scenario.lineZ - 0.5} />
      )}
      <OncomingTraffic sessionRef={sessionRef} count={scenario.oncomingCars} />
    </>
  );
}
