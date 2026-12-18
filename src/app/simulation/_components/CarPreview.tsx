'use client';
import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useEffect, useRef, useState } from 'react';
import type { Group } from 'three';
import { StreetCar } from '@/components/scene/StreetCar';
import type { StreetCarModel } from '@/components/scene/streetCars';

const PREVIEW_PAINT = '#f4c430';

function Turntable({ model }: { model: StreetCarModel }) {
  const table = useRef<Group>(null);
  useFrame((_, delta) => {
    if (table.current) table.current.rotation.y += delta * 0.5;
  });
  return (
    <group ref={table}>
      <StreetCar model={model} paint={PREVIEW_PAINT} />
    </group>
  );
}

/** The chosen car turning slowly on a small stage. Draws only while it is on screen. */
export function CarPreview({ model }: { model: StreetCarModel }) {
  const stage = useRef<HTMLDivElement>(null);
  const [isOnScreen, setIsOnScreen] = useState(false);

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setIsOnScreen(entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={stage} className="h-full">
      <Canvas
        frameloop={isOnScreen ? 'always' : 'demand'}
        camera={{ position: [4.2, 1.9, 4.2], fov: 35 }}
        dpr={[1, 1.5]}
      >
        <hemisphereLight args={['#ffffff', '#3a3a3a', 2]} />
        <directionalLight position={[4, 6, 3]} intensity={2.2} />
        <group position={[0, -0.75, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[3.2, 48]} />
            <meshStandardMaterial color="#1b1b1f" />
          </mesh>
          <Suspense fallback={null}>
            <Turntable model={model} />
          </Suspense>
        </group>
      </Canvas>
    </div>
  );
}
