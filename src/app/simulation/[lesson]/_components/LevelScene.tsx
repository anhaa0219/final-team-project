'use client';
import { Suspense, type RefObject } from 'react';
import type { SimLevel } from '@/lib/simLevels/types';
import type { InputReader } from '../_hooks/useDrivingInput';
import type { CameraView } from '../_lib/carLayout';
import type { HudStore } from '../_lib/hudStore';
import type { LevelCourse } from '../_lib/levelCourse';
import { crossIdOf, type RoadMap } from '../_lib/map/buildMap';
import { cellCentre } from '../_lib/map/geometry';
import { noStopKerbs } from '../_lib/map/stopZones';
import type { Session } from '../_lib/session';
import { CitySky } from './CitySky';
import { DirectionBoards } from './DirectionBoards';
import { GoalMarker } from './GoalMarker';
import { JunctionLights } from './JunctionLights';
import { KerbLines } from './KerbLines';
import { LevelCity } from './LevelCity';
import { MapGround } from './MapGround';
import { MapMarkings } from './MapMarkings';
import { MapSigns } from './MapSigns';
import { NoStopStretch } from './NoStopStretch';
import { OfficerFigure } from './OfficerFigure';
import { PlayerCar } from './PlayerCar';
import { RailTracks } from './RailTracks';
import { RoadPaint } from './RoadPaint';
import { RoadStructures } from './RoadStructures';
import { RoundaboutIslands } from './RoundaboutIslands';
import { TowedCar } from './TowedCar';
import { TrafficCars } from './TrafficCars';
import { Walkers } from './Walkers';
import { WarningTriangle } from './WarningTriangle';
import { ParkingArea } from './parking/ParkingArea';

type LevelSceneProps = {
  map: RoadMap;
  sim: SimLevel;
  seed: number;
  sessionRef: RefObject<Session<LevelCourse>>;
  input: InputReader;
  hud: HudStore;
  view: CameraView;
};

/** A chapter level in 3D: the tile map, its signs and lights, traffic, walkers and the player. */
export function LevelScene({ map, sim, seed, sessionRef, input, hud, view }: LevelSceneProps) {
  const night = sim.night === true;
  return (
    <>
      <CitySky seed={seed} night={night} />
      <directionalLight position={[60, 90, 40]} intensity={night ? 0.05 : 1.4} castShadow />
      <PlayerCar sessionRef={sessionRef} input={input} hud={hud} view={view} night={night} />
      {sim.towing && <TowedCar sessionRef={sessionRef} />}
      <MapGround map={map} />
      <RoundaboutIslands map={map} />
      <MapMarkings map={map} />
      <KerbLines map={map} />
      <RoadPaint map={map} />
      <RailTracks map={map} />
      <RoadStructures map={map} />
      <MapSigns map={map} />
      <DirectionBoards map={map} />
      {sim.parking && <ParkingArea lot={sim.parking} sessionRef={sessionRef} />}
      {sim.goal && <GoalMarker map={map} route={sim.player} goal={sim.goal} />}
      {sim.goal?.triangleM !== undefined && (
        <WarningTriangle sessionRef={sessionRef} distanceM={sim.goal.triangleM} />
      )}
      {noStopKerbs(sim).map(({ fromM, toM, dashed, kerb }) => (
        <NoStopStretch
          key={fromM}
          map={map}
          route={sim.player}
          fromM={fromM}
          toM={toM}
          dashed={dashed}
          kerb={kerb}
        />
      ))}
      <JunctionLights
        map={map}
        hasLight={sim.light !== undefined}
        arrow={sim.light?.arrow}
        sessionRef={sessionRef}
      />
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
        <TrafficCars traffic={sim.traffic ?? []} sessionRef={sessionRef} night={night} />
      </Suspense>
      <Walkers count={sim.walkers?.length ?? 0} sessionRef={sessionRef} />
    </>
  );
}
