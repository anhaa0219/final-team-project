'use client';

import { PerformanceMonitor } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { useState, type ReactNode } from 'react';
import { useMobileViewport } from '../_hooks/useMobileViewport';

type DriveCanvasProps = {
  children: ReactNode;
  paused?: boolean;
};

/** The 3D canvas every drive renders into; quality adapts to FPS and mobile viewport. */
export function DriveCanvas({ children, paused = false }: DriveCanvasProps) {
  const [desktopQuality, setDesktopQuality] = useState(2); // 0 low A 1 medium A 2 high
  const [mobileQuality, setMobileQuality] = useState(1);
  const { isMobile } = useMobileViewport();
  const quality = isMobile ? mobileQuality : desktopQuality;
  const setQuality = isMobile ? setMobileQuality : setDesktopQuality;
  const mobileDpr = [0.75, 1, 1.25][quality];

  return (
    <div
      className="absolute inset-0"
      style={{ touchAction: isMobile ? 'none' : 'auto' }}
      data-mobile-canvas={isMobile ? 'true' : 'false'}
    >
      <Canvas
        frameloop={paused ? 'demand' : 'always'}
        shadows={!isMobile && quality === 2 ? 'percentage' : false}
        dpr={isMobile ? mobileDpr : [0.5, 0.75, 1][quality]}
        gl={{ antialias: quality > 0, powerPreference: 'high-performance' }}
      >
        <PerformanceMonitor
          bounds={() => [40, 58]}
          onDecline={() => setQuality((level) => Math.max(0, level - 1))}
          onIncline={() => setQuality((level) => Math.min(2, level + 1))}
        />
        {children}
      </Canvas>
    </div>
  );
}
