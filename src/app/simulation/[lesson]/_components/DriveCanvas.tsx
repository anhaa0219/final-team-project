'use client';

import { PerformanceMonitor } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { useState, type ReactNode } from 'react';
import { SceneLoader } from '@/components/loading/SceneLoader';
import { useMobileSettings } from '../_hooks/useMobileSettings';
import { useMobileViewport } from '../_hooks/useMobileViewport';

type DriveCanvasProps = {
  children: ReactNode;
};

/** Weak phones (≤ 4 GB or ≤ 4 cores) start at low quality so they don't heat up; others at medium. */
function startMobileQuality(): number {
  if (typeof navigator === 'undefined') return 1;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency || 8;
  return memory <= 4 || cores <= 4 ? 0 : 1;
}

/** The 3D canvas every drive renders into; quality adapts to FPS and mobile viewport. */
export function DriveCanvas({ children }: DriveCanvasProps) {
  const [desktopQuality, setDesktopQuality] = useState(2); // 0 low A 1 medium A 2 high
  const [mobileQuality, setMobileQuality] = useState(startMobileQuality);
  const { isMobile } = useMobileViewport();
  const choice = useMobileSettings().quality; // phones only: picked in the ⚙ settings
  const autoQuality = isMobile ? mobileQuality : desktopQuality;
  const quality = !isMobile || choice === 'auto' ? autoQuality : choice;
  const setQuality = isMobile ? setMobileQuality : setDesktopQuality;
  const mobileDpr = [0.75, 1, 1.25][quality];

  return (
    <>
      <div
        className="absolute inset-0"
        style={{ touchAction: isMobile ? 'none' : 'auto' }}
        data-mobile-canvas={isMobile ? 'true' : 'false'}
      >
        <Canvas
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
      <SceneLoader />
    </>
  );
}
