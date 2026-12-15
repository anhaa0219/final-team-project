'use client';

import { PerformanceMonitor } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { useState, type ReactNode } from 'react';
import { SceneLoader } from '@/components/loading/SceneLoader';
import { useMobileSettings } from '../_hooks/useMobileSettings';
import { useMobileViewport } from '../_hooks/useMobileViewport';
import { RenderTierContext } from '../_hooks/useRenderTier';
import { DESKTOP_DPR, IDLE_FPS, renderTier } from '../_lib/renderTiers';
import { RenderTuning } from './RenderTuning';

type DriveCanvasProps = {
  isIdle?: boolean; // briefing or result card on top: the road only needs a slow refresh
  children: ReactNode;
};

/** Weak phones (≤ 4 GB or ≤ 4 cores) start at low quality so they don't heat up; others at medium. */
function startMobileQuality(): number {
  if (typeof navigator === 'undefined') return 1;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency || 8;
  return memory <= 4 || cores <= 4 ? 0 : 1;
}

/**
 * The 3D canvas every drive renders into. Quality (0 low … 2 high) starts from the device and
 * keeps following the frame rate; on phones the ⚙ sheet can fix it instead ("Авто" = adapt).
 */
export function DriveCanvas({ isIdle = false, children }: DriveCanvasProps) {
  const [desktopQuality, setDesktopQuality] = useState(2);
  const [mobileQuality, setMobileQuality] = useState(startMobileQuality);
  const { isMobile } = useMobileViewport();
  const choice = useMobileSettings().quality; // phones only: picked in the ⚙ settings
  const autoQuality = isMobile ? mobileQuality : desktopQuality;
  const quality = !isMobile || choice === 'auto' ? autoQuality : choice;
  const setQuality = isMobile ? setMobileQuality : setDesktopQuality;
  const tier = renderTier(quality);
  const maxFps = isIdle ? IDLE_FPS : isMobile ? tier.maxFps : null;
  // Never draw more pixels than the screen has.
  const screenDpr = typeof window === 'undefined' ? 1 : window.devicePixelRatio;
  const dpr = Math.min(screenDpr, isMobile ? tier.dpr : DESKTOP_DPR[quality]);

  return (
    <>
      <div
        className="absolute inset-0"
        style={{ touchAction: isMobile ? 'none' : 'auto' }}
        data-mobile-canvas={isMobile ? 'true' : 'false'}
      >
        {/* Behind the cards the mirrors stop: nobody can see them. */}
        <RenderTierContext value={isIdle ? { ...tier, mirrorHz: 0 } : tier}>
          <Canvas
            shadows={!isMobile && quality === 2 ? 'percentage' : false}
            dpr={dpr}
            frameloop={maxFps === null ? 'always' : 'demand'}
            gl={{ antialias: quality > 0, powerPreference: 'high-performance' }}
          >
            {!isIdle && (
              // Under a frame cap, holding the cap counts as smooth enough to try a higher tier.
              <PerformanceMonitor
                bounds={() => (maxFps === null ? [40, 58] : [maxFps * 0.8, maxFps - 1])}
                flipflops={4}
                onDecline={() => setQuality((level) => Math.max(0, level - 1))}
                onIncline={() => setQuality((level) => Math.min(2, level + 1))}
                onFallback={() => setQuality(0)}
              />
            )}
            <RenderTuning fps={maxFps} />
            {children}
          </Canvas>
        </RenderTierContext>
      </div>
      <SceneLoader />
    </>
  );
}
