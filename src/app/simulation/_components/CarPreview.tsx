'use client';
import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useEffect, useRef, useState } from 'react';
import type { Group } from 'three';
import { StreetCar } from '@/components/scene/StreetCar';
import type { StreetCarModel } from '@/components/scene/streetCars';

type CarPreviewProps = { model: StreetCarModel; paint: string };

function Turntable({ model, paint }: CarPreviewProps) {
  const table = useRef<Group>(null);
  useFrame((_, delta) => {
    if (table.current) table.current.rotation.y += delta * 0.5;
  });
  return (
    <group ref={table}>
      <StreetCar model={model} paint={paint} />
    </group>
  );
}

/** The chosen car turning slowly on a small stage. Draws only while it is on screen. */
export function CarPreview({ model, paint }: CarPreviewProps) {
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
            <meshStandardMaterial color="#3a3b42" />
          </mesh>
          <Suspense fallback={null}>
            <Turntable model={model} paint={paint} />
          </Suspense>
        </group>
      </Canvas>
    </div>
  );
}
