'use client';
import { PerformanceMonitor } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Suspense, useRef, useState, type PointerEvent, type WheelEvent } from 'react';
import { SkyAndSun, SUN_DIRECTION } from '@/components/scene/SkyAndSun';
import { BackdropWorld } from './BackdropWorld';
import { CameraRig } from './CameraRig';
import { createControls, MAX_SPEED, MIN_SPEED } from './controls';
import { HeroCar } from './HeroCar';
import { SpeedStreaks } from './SpeedStreaks';

export const CAR_COLORS = [
  '#d63a2f',
  '#f2b134',
  '#eef1f4',
  '#2f7dd6',
  '#1aa38a',
  '#7a4cc2',
  '#16181c',
];
const CLICK_SLOP_PX = 5;

/**
 * Daylight steppe drive behind the login and menu (CC0 HDRI sky, photo textures).
 * Move: steer · drag: orbit the camera · scroll: speed · click: repaint.
 */
export function DrivingBackdrop() {
  const controls = useRef(createControls());
  const drag = useRef({ x: 0, y: 0, moved: 0 });
  const [colorIndex, setColorIndex] = useState(0);
  const [dpr, setDpr] = useState(1);

  const onPointerDown = (event: PointerEvent) => {
    drag.current = { x: event.clientX, y: event.clientY, moved: 0 };
    controls.current.isDragging = true;
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!controls.current.isDragging) return;
    const dx = event.clientX - drag.current.x;
    const dy = event.clientY - drag.current.y;
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      moved: drag.current.moved + Math.abs(dx) + Math.abs(dy),
    };
    controls.current.orbit -= dx * 0.006;
    controls.current.lift = Math.max(-1.8, Math.min(6, controls.current.lift + dy * 0.02));
    controls.current.lastInteraction = performance.now();
  };
  const onPointerUp = () => {
    controls.current.isDragging = false;
    if (drag.current.moved < CLICK_SLOP_PX)
      setColorIndex((index) => (index + 1) % CAR_COLORS.length);
  };
  const onWheel = (event: WheelEvent) => {
    const next = controls.current.targetSpeed - event.deltaY * 0.02;
    controls.current.targetSpeed = Math.max(MIN_SPEED, Math.min(MAX_SPEED, next));
    controls.current.lastInteraction = performance.now();
  };

  return (
    <div
      className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={() => (controls.current.isDragging = false)}
      onWheel={onWheel}
    >
      <Canvas
        dpr={dpr}
        gl={{ antialias: dpr >= 1, powerPreference: 'high-performance' }}
        camera={{ position: [6, 3.2, 9], fov: 46, near: 0.5, far: 1200 }}
      >
        <PerformanceMonitor
          bounds={() => [40, 58]}
          onDecline={() => setDpr((current) => Math.max(0.5, current - 0.25))}
          onIncline={() => setDpr((current) => Math.min(1, current + 0.25))}
        />
        <Suspense fallback={null}>
          <SkyAndSun hazeNear={140} hazeFar={1100} />
          <BackdropWorld controlsRef={controls} />
        </Suspense>
        <directionalLight
          position={SUN_DIRECTION.map((axis) => axis * 40) as [number, number, number]}
          intensity={2.4}
          color="#fff3e0"
        />
        <HeroCar color={CAR_COLORS[colorIndex]} controlsRef={controls} />
        <SpeedStreaks controlsRef={controls} />
        <CameraRig controlsRef={controls} />
      </Canvas>
    </div>
  );
}
