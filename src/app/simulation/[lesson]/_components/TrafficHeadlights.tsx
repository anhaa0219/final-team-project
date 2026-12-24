'use client';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { AdditiveBlending, SpriteMaterial, Vector3, type Group } from 'three';
import { glowTexture, LAMP } from '@/components/scene/headBeam';
import { PATCH, roadBeamTexture } from '@/components/scene/roadBeam';

const GLOW_M = 0.95;
const GROWS_OVER_M = 45; // a far lamp keeps looking bright: its glow doubles over this distance
const MAX_GROWTH = 3;
const PROUD_M = 0.3; // the glow hangs this far before the bumper, so the bodywork cannot hide it
const ROAD_Y = 0.05; // just above the painted lines
const scratch = { toCamera: new Vector3(), lamps: new Vector3(), back: new Vector3() };

/** The same laser-lens dipped beam as the player's, for a car in traffic whose front is at -z. */
export function TrafficHeadlights({ halfLength }: { halfLength: number }) {
  const lamps = useRef<Group>(null);
  const glow = useMemo(
    () =>
      new SpriteMaterial({
        map: glowTexture(),
        blending: AdditiveBlending,
        depthWrite: false,
        transparent: true,
      }),
    [],
  );

  useFrame(({ camera }) => {
    const group = lamps.current;
    if (!group) return;
    const toCamera = camera
      .getWorldPosition(scratch.toCamera) // the driver's eye rides in the car: its own position is local
      .sub(group.getWorldPosition(scratch.lamps));
    const distance = toCamera.length();
    // Seen from the front only: 1 head-on, 0 from the side and from behind.
    const facing = -toCamera.dot(group.getWorldDirection(scratch.back)) / Math.max(distance, 0.01);
    group.visible = facing > 0;
    const size = GLOW_M * Math.min(MAX_GROWTH, 1 + distance / GROWS_OVER_M);
    for (const sprite of group.children)
      sprite.scale.setScalar(size * Math.sqrt(Math.max(0, facing)));
  });

  return (
    <group position-z={-halfLength}>
      <group ref={lamps} position-z={-PROUD_M}>
        {[-LAMP.x, LAMP.x].map((x) => (
          <sprite key={x} material={glow} position={[x, LAMP.y, 0]} />
        ))}
      </group>
      <mesh position={[0, ROAD_Y, -PATCH.length / 2]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[PATCH.width, PATCH.length]} />
        <meshBasicMaterial
          map={roadBeamTexture()}
          blending={AdditiveBlending}
          depthWrite={false}
          transparent
          opacity={0.2}
        />
      </mesh>
    </group>
  );
}
