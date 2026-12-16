'use client';
import { useMemo } from 'react';
import { StreetCar } from '@/components/scene/StreetCar';
import { trafficModel } from '@/components/scene/streetCars';
import type { ParkingLot } from '@/lib/simLevels/parking/types';
import { PARKED_PAINTS } from '../../_lib/parking/paints';
import { parkedPoses } from '../../_lib/parking/parkingCourse';

/** The cars already standing in the car park. */
export function ParkedCars({ lot }: { lot: ParkingLot }) {
  const poses = useMemo(() => parkedPoses(lot), [lot]);
  return poses.map(({ x, z, heading }, i) => (
    <StreetCar
      key={i}
      model={trafficModel(i + 1)}
      paint={PARKED_PAINTS[i % PARKED_PAINTS.length]}
      position={[x, 0, z]}
      rotation={[0, -heading, 0]}
    />
  ));
}
