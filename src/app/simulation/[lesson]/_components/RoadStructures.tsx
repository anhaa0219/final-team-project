'use client';
import { useMemo } from 'react';
import type { RoadMap } from '../_lib/map/buildMap';
import { structuresOf } from '../_lib/map/structures';
import { BridgeSpan } from './BridgeSpan';
import { TunnelShell } from './TunnelShell';

/** Every bridge and tunnel on the level's roads. */
export function RoadStructures({ map }: { map: RoadMap }) {
  const structures = useMemo(() => structuresOf(map), [map]);
  return structures.map((structure) =>
    structure.kind === 'bridge' ? (
      <BridgeSpan key={`${structure.centre.x},${structure.centre.z}`} structure={structure} />
    ) : (
      <TunnelShell key={`${structure.centre.x},${structure.centre.z}`} structure={structure} />
    ),
  );
}
