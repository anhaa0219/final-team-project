'use client';
import { Suspense, type RefObject } from 'react';
import type { InputReader } from '../_hooks/useDrivingInput';
import type { CameraView } from '../_lib/carLayout';
import type { HudStore } from '../_lib/hudStore';
import type { LevelCourse } from '../_lib/levelCourse';
import { crossIdOf, type RoadMap } from '../_lib/map/buildMap';
import { cellCentre } from '../_lib/map/geometry';
import type { Session } from '../_lib/session';
import { CitySky } from './CitySky';
import { JunctionLights } from './JunctionLights';
import { LevelCity } from './LevelCity';
import { MapGround } from './MapGround';
import { MapMarkings } from './MapMarkings';
import { MapSigns } from './MapSigns';
import { OfficerFigure } from './OfficerFigure';
import { PlayerCar } from './PlayerCar';
import { RoadPaint } from './RoadPaint';
import { TrafficCars } from './TrafficCars';
import { Walkers } from './Walkers';

type LevelSceneProps = {
  map: RoadMap;
  hasLight: boolean;
  seed: number;
  trafficCount: number;
  walkerCount: number;
  sessionRef: RefObject<Session<LevelCourse>>;
  input: InputReader;
  hud: HudStore;
  view: CameraView;
};

/** A chapter level in 3D: the tile map, its signs and lights, traffic, walkers and the player. */
export function LevelScene({
  map,
  hasLight,
  seed,
  trafficCount,
  walkerCount,
  sessionRef,
  input,
  hud,
  view,
}: LevelSceneProps) {
  return (
    <>
      <CitySky seed={seed} />
      <directionalLight position={[60, 90, 40]} intensity={1.4} castShadow />
      <PlayerCar sessionRef={sessionRef} input={input} hud={hud} view={view} />
      <MapGround map={map} />
      <MapMarkings map={map} />
      <RoadPaint map={map} />
      <MapSigns map={map} />
      <JunctionLights map={map} hasLight={hasLight} sessionRef={sessionRef} />
      {map.tiles.map((tile) =>
        tile.kind === 'cross' && tile.control === 'officer' ? (
          <OfficerFigure
            key={crossIdOf(tile)}
            crossId={crossIdOf(tile)}
            {...cellCentre(tile.at)}
            sessionRef={sessionRef}
          />
        ) : null,
      )}
      <Suspense fallback={null}>
        <LevelCity map={map} seed={seed} />
      </Suspense>
      <Suspense fallback={null}>
        <TrafficCars count={trafficCount} sessionRef={sessionRef} />
      </Suspense>
      <Walkers count={walkerCount} sessionRef={sessionRef} />
    </>
  );
}
