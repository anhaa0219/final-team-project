'use client';

import { PerformanceMonitor } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { useRef, useState, type ReactNode } from 'react';
import { SceneLoader } from '@/components/loading/SceneLoader';
import { useMobileSettings } from '../_hooks/useMobileSettings';
import { useMobileViewport } from '../_hooks/useMobileViewport';
import { RenderTierContext } from '../_hooks/useRenderTier';
import { DESKTOP_DPR, IDLE_FPS, fpsBounds, renderTier, stepQuality } from '../_lib/renderTiers';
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
  const declines = useRef(0); // steps down so far; after two there are no more steps up
  const { isMobile } = useMobileViewport();
  const choice = useMobileSettings().quality; // phones only: picked in the ⚙ settings
  const isAuto = !isMobile || choice === 'auto';
  const autoQuality = isMobile ? mobileQuality : desktopQuality;
  const quality = isAuto ? autoQuality : choice;
  const setQuality = isMobile ? setMobileQuality : setDesktopQuality;
  const tier = renderTier(quality, isMobile);
  const maxFps = isIdle ? IDLE_FPS : isMobile ? tier.maxFps : null;
  // Never draw more pixels than the screen has.
  const screenDpr = typeof window === 'undefined' ? 1 : window.devicePixelRatio;
  const dpr = Math.min(screenDpr, isMobile ? tier.dpr : DESKTOP_DPR[quality]);
  const followFps = (step: 1 | -1) => {
    const next = stepQuality({ level: autoQuality, declines: declines.current }, step);
    declines.current = next.declines;
    if (next.level !== autoQuality) setQuality(next.level);
  };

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
            {!isIdle && isAuto && (
              // No flipflops / onFallback: drei counts every step, even a step up at the top, so
              // its fallback dropped smooth devices to low for good ~12 s into every drive.
              <PerformanceMonitor
                bounds={() => fpsBounds(maxFps)}
                onDecline={() => followFps(-1)}
                onIncline={() => followFps(1)}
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
