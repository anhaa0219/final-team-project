'use client';
import { Suspense, type RefObject } from 'react';
import type { ParkingLot } from '@/lib/simLevels/parking/types';
import type { Session } from '../../_lib/session';
import { BayLines } from './BayLines';
import { ParkedCars } from './ParkedCars';
import { TargetBay } from './TargetBay';
import { WheelStops } from './WheelStops';

type ParkingAreaProps = { lot: ParkingLot; sessionRef: RefObject<Session> };

/** Everything on a parking level's asphalt: painted bays, the cars in them and the free space. */
export function ParkingArea({ lot, sessionRef }: ParkingAreaProps) {
  return (
    <>
      <BayLines bays={lot.bays} boxed={lot.boxed} />
      {!lot.boxed && <WheelStops bays={lot.bays} />}
      <Suspense fallback={null}>
        <TargetBay lot={lot} sessionRef={sessionRef} />
      </Suspense>
      <Suspense fallback={null}>
        <ParkedCars lot={lot} />
      </Suspense>
    </>
  );
}
