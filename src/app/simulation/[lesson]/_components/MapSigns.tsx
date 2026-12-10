'use client';
import { useMemo } from 'react';
import { makeSign } from '@/lib/scene/signs';
import type { RoadMap } from '../_lib/map/buildMap';
import { signSpots } from '../_lib/map/props';

/** The level's road signs, built once. */
export function MapSigns({ map }: { map: RoadMap }) {
  const signs = useMemo(() => signSpots(map).map((spot) => makeSign(spot)), [map]);
  return (
    <>
      {signs.map((sign, i) => (
        <primitive key={i} object={sign} />
      ))}
    </>
  );
}
