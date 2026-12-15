'use client';
import { useMemo } from 'react';
import * as THREE from 'three';
import type { RoadMap } from '../_lib/map/buildMap';
import { dashSpans, kerbSegments, segmentFrame } from '../_lib/map/kerbLines';

const WIDTH_M = 0.2;

/** The yellow no-stopping lines along the kerbs (zebras, junctions, stopping signs). */
export function KerbLines({ map }: { map: RoadMap }) {
  const strips = useMemo(
    () =>
      kerbSegments(map).map((segment) => {
        const frame = segmentFrame(segment);
        return { ...frame, spans: dashSpans(frame.length, segment.dashed) };
      }),
    [map],
  );
  const geometry = useMemo(() => new THREE.PlaneGeometry(WIDTH_M, 1), []);
  const material = useMemo(() => new THREE.MeshBasicMaterial({ color: '#f2c200' }), []);
  return (
    <>
      {strips.map((strip, i) => (
        <group key={i} position={[strip.x, 0.03, strip.z]} rotation={[0, strip.angle, 0]}>
          {strip.spans.map(({ at, long }) => (
            <mesh
              key={at}
              geometry={geometry}
              material={material}
              position={[0, 0, at]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={[1, long, 1]}
            />
          ))}
        </group>
      ))}
    </>
  );
}
