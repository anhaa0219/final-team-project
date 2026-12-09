'use client';
import { Suspense, type RefObject } from 'react';
import { Effects } from './atmosphere/Effects';
import { SceneLighting } from './atmosphere/SceneLighting';
import { SkyDome } from './atmosphere/SkyDome';
import { CameraRig } from './CameraRig';
import { CityStreet } from './city/CityStreet';
import type { BackdropControls } from './controls';
import { HeroCar } from './HeroCar';
import { OncomingTraffic } from './life/OncomingTraffic';
import { Pedestrians } from './life/Pedestrians';
import { Rain } from './weather/Rain';
import { Snow } from './weather/Snow';

type CitySceneProps = {
  controlsRef: RefObject<BackdropControls>;
  carColor: string;
  withEffects: boolean;
};

/**
 * Everything inside the canvas: the looping city drive, its weather and time of day, people and
 * traffic. Heavy parts load in their own Suspense so the street shows up as soon as it can.
 */
export function CityScene({ controlsRef, carColor, withEffects }: CitySceneProps) {
  return (
    <>
      <SceneLighting />
      <SkyDome />
      <Suspense fallback={null}>
        <CityStreet controlsRef={controlsRef} />
      </Suspense>
      <Suspense fallback={null}>
        <Pedestrians controlsRef={controlsRef} />
      </Suspense>
      <OncomingTraffic controlsRef={controlsRef} />
      <HeroCar color={carColor} controlsRef={controlsRef} />
      <Rain controlsRef={controlsRef} />
      <Snow controlsRef={controlsRef} />
      <CameraRig controlsRef={controlsRef} />
      {withEffects && <Effects />}
    </>
  );
}
