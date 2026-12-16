'use client';
import { useMemo } from 'react';
import type { RoadMap } from '../_lib/map/buildMap';
import { overpassesOf } from '../_lib/map/overpasses';
import { structuresOf } from '../_lib/map/structures';
import { BridgeSpan } from './BridgeSpan';
import { OverpassDeck } from './OverpassDeck';
import { TunnelShell } from './TunnelShell';

/** Every bridge, tunnel and overpass on the level's roads. */
export function RoadStructures({ map }: { map: RoadMap }) {
  const structures = useMemo(() => structuresOf(map), [map]);
  const overpasses = useMemo(() => overpassesOf(map), [map]);
  return (
    <>
      {structures.map((structure) =>
        structure.kind === 'bridge' ? (
          <BridgeSpan key={`${structure.centre.x},${structure.centre.z}`} structure={structure} />
        ) : (
          <TunnelShell key={`${structure.centre.x},${structure.centre.z}`} structure={structure} />
        ),
      )}
      {overpasses.map((overpass) => (
        <OverpassDeck key={`o${overpass.centre.x},${overpass.centre.z}`} overpass={overpass} />
      ))}
    </>
  );
}
