'use client';
import { Suspense, type RefObject } from 'react';
import type { ParkingLot, ParkingTask } from '@/lib/simLevels/parking/types';
import type { LevelCourse } from '../../_lib/levelCourse';
import { taskBays } from '../../_lib/parking/parkingCheck';
import type { Session } from '../../_lib/session';
import { BannedBays } from './BannedBays';
import { BayLines } from './BayLines';
import { ParkedCars } from './ParkedCars';
import { Passers } from './Passers';
import { RoofSlab } from './RoofSlab';
import { Solids } from './Solids';
import { TargetBay } from './TargetBay';
import { WheelStops } from './WheelStops';

type ParkingAreaProps = { lot: ParkingLot; sessionRef: RefObject<Session<LevelCourse>> };

/**
 * Everything on a parking level's asphalt: painted bays, the cars in them, walls and pillars, who
 * goes by, and the green marks of the task to do.
 */
export function ParkingArea({ lot, sessionRef }: ParkingAreaProps) {
  const hatched = new Set(lot.banned?.flatMap(({ bay, look }) => (look === 'hatched' ? bay : [])));
  const stops = lot.bays.filter(
    ({ marking = 'sides' }, i) => marking === 'sides' && !hatched.has(i),
  );
  // A way out needs no P, and over a garage it would stick out through the roof.
  const hasSign = ({ kind }: ParkingTask) => kind === 'park' && (!lot.roof || lot.isRoom === true);
  return (
    <>
      <BayLines bays={lot.bays} />
      {stops.length > 0 && <WheelStops bays={stops} />}
      {lot.banned && <BannedBays lot={lot} banned={lot.banned} />}
      {lot.solids && <Solids solids={lot.solids} />}
      {lot.roof && <RoofSlab roof={lot.roof} />}
      <Suspense fallback={null}>
        {lot.tasks.flatMap((task, index) =>
          taskBays(task).map((bay, i) => (
            <TargetBay
              key={`${index}-${i}`}
              {...{ bay, task, hasSign: hasSign(task), index, sessionRef }}
            />
          )),
        )}
      </Suspense>
      <Suspense fallback={null}>
        <ParkedCars lot={lot} />
        {lot.passers && <Passers passers={lot.passers} sessionRef={sessionRef} />}
      </Suspense>
    </>
  );
}
