'use client';
import { useEffect, useRef, useSyncExternalStore, type RefObject } from 'react';
import { STARS } from '../../_lib/free/city';
import { FREE_START, type FreeStore } from '../../_lib/free/freeStore';
import type { LevelCourse } from '../../_lib/levelCourse';
import type { RoadMap } from '../../_lib/map/buildMap';
import type { Session } from '../../_lib/session';

const MARGIN_M = 14;
const REFRESH_MS = 100;

function viewBoxOf({ asphalt }: RoadMap): string {
  const minX = Math.min(...asphalt.map((rect) => rect.minX)) - MARGIN_M;
  const maxX = Math.max(...asphalt.map((rect) => rect.maxX)) + MARGIN_M;
  const minZ = Math.min(...asphalt.map((rect) => rect.minZ)) - MARGIN_M;
  const maxZ = Math.max(...asphalt.map((rect) => rect.maxZ)) + MARGIN_M;
  return `${minX} ${minZ} ${maxX - minX} ${maxZ - minZ}`;
}

type FreeMinimapProps = {
  map: RoadMap;
  store: FreeStore;
  sessionRef: RefObject<Session<LevelCourse>>;
  className: string;
};

/** The whole city from above (north up): streets, the stars still out there and the car. */
export function FreeMinimap({ map, store, sessionRef, className }: FreeMinimapProps) {
  const arrow = useRef<SVGPathElement>(null);
  const { stars } = useSyncExternalStore(store.subscribe, store.get, () => FREE_START);

  useEffect(() => {
    const place = () => {
      const { x, z, heading } = sessionRef.current.car;
      const degrees = (heading * 180) / Math.PI;
      arrow.current?.setAttribute('transform', `translate(${x} ${z}) rotate(${degrees})`);
    };
    place();
    const timer = window.setInterval(place, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [sessionRef]);

  return (
    <div
      className={`pointer-events-none rounded-2xl border border-brand/35 bg-ink/80 p-1.5 text-white ${className}`}
    >
      <svg viewBox={viewBoxOf(map)} className="w-full" role="img" aria-label="Хотын зураг">
        {map.asphalt.map((rect, i) => (
          <rect
            key={i}
            x={rect.minX}
            y={rect.minZ}
            width={rect.maxX - rect.minX}
            height={rect.maxZ - rect.minZ}
            className="fill-white/35"
          />
        ))}
        {STARS.map(({ x, z }, i) =>
          stars.includes(i) ? null : (
            <circle key={i} cx={x} cy={z} r={8} className="fill-brand stroke-ink" strokeWidth={2} />
          ),
        )}
        <path
          ref={arrow}
          d="M0 -17 L12 13 L0 6 L-12 13 Z"
          className="fill-rose-500 stroke-white"
          strokeWidth={3}
        />
      </svg>
      <p className="pt-0.5 text-center font-display text-sm font-black tabular-nums text-brand">
        ★ {stars.length} / {STARS.length}
      </p>
    </div>
  );
}
