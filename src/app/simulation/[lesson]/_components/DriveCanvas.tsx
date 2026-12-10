'use client';
import { PerformanceMonitor } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { useState, type ReactNode } from 'react';

/** The 3D canvas every drive renders into; quality steps down or up with the measured FPS. */
export function DriveCanvas({ children }: { children: ReactNode }) {
  const [quality, setQuality] = useState(2); // 0 low · 1 medium · 2 high
  return (
    <Canvas
      shadows={quality === 2 ? 'percentage' : false}
      dpr={[0.5, 0.75, 1][quality]}
      gl={{ antialias: quality > 0, powerPreference: 'high-performance' }}
    >
      <PerformanceMonitor
        bounds={() => [40, 58]}
        onDecline={() => setQuality((level) => Math.max(0, level - 1))}
        onIncline={() => setQuality((level) => Math.min(2, level + 1))}
      />
      {children}
    </Canvas>
  );
}
