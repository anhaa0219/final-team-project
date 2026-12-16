'use client';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { ExtrudeGeometry, Shape, type Group } from 'three';
import { STARS } from '../../_lib/free/city';
import type { FreeStore } from '../../_lib/free/freeStore';

const POINTS = 5;
const OUTER_M = 0.75;
const INNER_M = 0.33;
const HOVER_M = 1.4;

function starGeometry(): ExtrudeGeometry {
  const shape = new Shape();
  for (let i = 0; i < POINTS * 2; i++) {
    const radius = i % 2 === 0 ? OUTER_M : INNER_M;
    const angle = (Math.PI * i) / POINTS;
    const [x, y] = [Math.sin(angle) * radius, Math.cos(angle) * radius];
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelSize: 0.05,
    bevelThickness: 0.05,
    bevelSegments: 2,
  });
  geometry.center();
  return geometry;
}

/** Gold stars turning over the lanes, each in a soft beam that shows from down the street. */
export function FreeStars({ store }: { store: FreeStore }) {
  const stars = useRef<(Group | null)[]>([]);
  const geometry = useMemo(() => starGeometry(), []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(({ clock }) => {
    const collected = store.get().stars;
    stars.current.forEach((star, i) => {
      if (!star) return;
      star.visible = !collected.includes(i);
      star.rotation.y = clock.elapsedTime * 1.8 + i;
      star.position.y = Math.sin(clock.elapsedTime * 2 + i) * 0.12;
    });
  });

  return (
    <>
      {STARS.map(({ x, z }, i) => (
        <group key={i} position={[x, 0, z]}>
          <group
            ref={(star: Group | null) => {
              stars.current[i] = star;
            }}
          >
            <mesh geometry={geometry} position={[0, HOVER_M, 0]}>
              <meshStandardMaterial
                color="#ffc400"
                emissive="#ff9d00"
                emissiveIntensity={0.7}
                metalness={0.3}
                roughness={0.35}
              />
            </mesh>
            <mesh position={[0, 4, 0]}>
              <cylinderGeometry args={[0.5, 0.9, 8, 16, 1, true]} />
              <meshBasicMaterial
                color="#ffd75e"
                transparent
                opacity={0.16}
                depthWrite={false}
                side={2}
              />
            </mesh>
          </group>
        </group>
      ))}
    </>
  );
}
