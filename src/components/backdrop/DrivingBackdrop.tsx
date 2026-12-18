'use client';
import { PerformanceMonitor } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { useRef, useState, useSyncExternalStore, type PointerEvent, type WheelEvent } from 'react';
import { useSceneLoad } from '@/components/loading/useSceneLoad';
import { CityScene } from './CityScene';
import { createControls, MAX_SPEED, MIN_SPEED } from './controls';

export const CAR_COLORS = [
  '#ffc400',
  '#d63a2f',
  '#eef1f4',
  '#2f7dd6',
  '#1aa38a',
  '#7a4cc2',
  '#16181c',
];
const CLICK_SLOP_PX = 5;
const TOUCH_QUERY = '(hover: none) and (pointer: coarse)';

function subscribeTouch(onChange: () => void) {
  const media = window.matchMedia(TOUCH_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}
const isTouchScreen = () => window.matchMedia(TOUCH_QUERY).matches;

/**
 * A looping drive through a city that cycles through seasons, weather and time of day
 * (CC0 HDRI skies, photo textures, rigged walkers). Move: steer · drag: orbit · scroll: speed ·
 * click: repaint. Drops resolution, then post effects, on slow devices. No loading screen: the
 * page (sign-in form, menu) works at once and the city fades in when loaded. No shadows on touch.
 */
export function DrivingBackdrop() {
  const controls = useRef(createControls());
  const drag = useRef({ x: 0, y: 0, moved: 0 });
  const [colorIndex, setColorIndex] = useState(0);
  const [dpr, setDpr] = useState(1);
  const [withEffects, setWithEffects] = useState(true);
  const { done: isLoaded } = useSceneLoad();
  const isTouch = useSyncExternalStore(subscribeTouch, isTouchScreen, () => false);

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
  const onDecline = () => {
    if (dpr <= 0.75) setWithEffects(false);
    setDpr((current) => Math.max(0.5, current - 0.25));
  };

  return (
    <div
      className={`absolute inset-0 cursor-grab touch-none transition-opacity duration-700 active:cursor-grabbing motion-reduce:transition-none ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={() => (controls.current.isDragging = false)}
      onWheel={onWheel}
    >
      <Canvas
        shadows={!isTouch}
        dpr={dpr}
        gl={{ antialias: false, powerPreference: 'high-performance', stencil: false }}
        camera={{ position: [6, 3.2, 9], fov: 46, near: 0.3, far: 1200 }}
      >
        <PerformanceMonitor
          bounds={() => [38, 58]}
          onDecline={onDecline}
          onIncline={() => setDpr((current) => Math.min(1.25, current + 0.25))}
        />
        <CityScene
          controlsRef={controls}
          carColor={CAR_COLORS[colorIndex]}
          withEffects={withEffects}
        />
      </Canvas>
    </div>
  );
}
