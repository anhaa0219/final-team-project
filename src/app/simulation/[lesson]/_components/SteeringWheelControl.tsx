'use client';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useHaptics } from '../_hooks/useHaptics';
import type { InputReader } from '../_hooks/useDrivingInput';
import { capturePointer } from '../_lib/pointerCapture';

type Props = { input: InputReader };

const FULL_LOCK_DEG = 120; // turning the on-screen wheel this far = full steering
const HUB_SHARE = 0.25; // a thumb this near the centre (share of the radius) gives a jumpy angle

/** The thumb's angle around the wheel centre in degrees; null when too near the centre. */
function angleAt(event: PointerEvent<HTMLDivElement>): number | null {
  const box = event.currentTarget.getBoundingClientRect();
  const x = event.clientX - (box.left + box.width / 2);
  const y = event.clientY - (box.top + box.height / 2);
  if (Math.hypot(x, y) < (box.width / 2) * HUB_SHARE) return null;
  return (Math.atan2(y, x) * 180) / Math.PI;
}

/** Shortest signed turn between two angles, in degrees. */
function turnBetween(from: number, to: number): number {
  return ((to - from + 540) % 360) - 180;
}

/**
 * A big translucent wheel: put a thumb anywhere on it and turn it around its centre, like a
 * real wheel. It springs back to straight when you let go.
 */
export function SteeringWheelControl({ input }: Props) {
  const pointerId = useRef<number | null>(null);
  const lastAngle = useRef<number | null>(null);
  const turned = useRef(0); // degrees turned since the thumb went down
  const [steer, setSteer] = useState(0);
  const buzz = useHaptics();

  const apply = (value: number) => {
    const next = Math.max(-1, Math.min(1, value));
    setSteer(next);
    input.setTouchSteer(next);
  };

  useEffect(() => {
    const clear = () => {
      pointerId.current = null;
      setSteer(0);
      input.setTouchSteer(0);
    };
    const onVisibility = () => {
      if (document.hidden) clear();
    };
    window.addEventListener('blur', clear);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('blur', clear);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [input]);

  const release = (event: PointerEvent<HTMLDivElement>) => {
    if (pointerId.current !== event.pointerId) return;
    pointerId.current = null;
    apply(0);
  };

  return (
    <div
      className="pointer-events-auto relative size-[calc(var(--ctl)*2.1)] select-none"
      style={{ touchAction: 'none' }}
      onPointerDown={(event) => {
        if (pointerId.current !== null) return;
        pointerId.current = event.pointerId;
        lastAngle.current = angleAt(event);
        turned.current = 0;
        capturePointer(event.currentTarget, event.pointerId);
        buzz();
      }}
      onPointerMove={(event) => {
        if (pointerId.current !== event.pointerId) return;
        const angle = angleAt(event);
        const last = lastAngle.current;
        lastAngle.current = angle; // over the hub: pick up again where the thumb comes out
        if (angle === null || last === null) return;
        // Stops at full lock, so turning back answers at once (no extra turns to unwind).
        const total = turned.current + turnBetween(last, angle);
        turned.current = Math.max(-FULL_LOCK_DEG, Math.min(FULL_LOCK_DEG, total));
        apply(turned.current / FULL_LOCK_DEG);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      aria-label="Жолооны хүрд"
      role="slider"
      aria-valuemin={-100}
      aria-valuemax={100}
      aria-valuenow={Math.round(steer * 100)}
    >
      <svg
        viewBox="0 0 100 100"
        className="size-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]"
        style={{ transform: `rotate(${steer * FULL_LOCK_DEG}deg)` }}
        aria-hidden
      >
        <circle
          cx={50}
          cy={50}
          r={44}
          fill="none"
          stroke="black"
          strokeOpacity={0.35}
          strokeWidth={11}
        />
        <circle
          cx={50}
          cy={50}
          r={44}
          fill="none"
          stroke="white"
          strokeOpacity={0.55}
          strokeWidth={2}
        />
        <path d="M8 50h28M64 50h28M50 64v28" stroke="black" strokeOpacity={0.35} strokeWidth={9} />
        <circle
          cx={50}
          cy={50}
          r={13}
          fill="black"
          fillOpacity={0.35}
          stroke="white"
          strokeOpacity={0.55}
          strokeWidth={2}
        />
        <rect x={47} y={3} width={6} height={9} rx={2} fill="#ffc400" />
      </svg>
    </div>
  );
}
