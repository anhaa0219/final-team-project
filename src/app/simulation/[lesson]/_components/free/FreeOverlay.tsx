'use client';
import { useSyncExternalStore, type RefObject } from 'react';
import { FREE_START, type FreeStore } from '../../_lib/free/freeStore';
import type { LevelCourse } from '../../_lib/levelCourse';
import type { RoadMap } from '../../_lib/map/buildMap';
import { EDGE_LEFT, EDGE_TOP } from '../../_lib/safeArea';
import type { Session } from '../../_lib/session';
import { FreeMinimap } from './FreeMinimap';
import { FreeNotice } from './FreeNotice';

type FreeOverlayProps = {
  map: RoadMap;
  store: FreeStore;
  sessionRef: RefObject<Session<LevelCourse>>;
  isMobile: boolean;
  onFinish: () => void;
};

/**
 * What the free drive adds over the usual dashboard: the finish button, the city map with the star
 * count and the notices. Phones: the map sits under the speed, notices stay off the controls.
 */
export function FreeOverlay({ map, store, sessionRef, isMobile, onFinish }: FreeOverlayProps) {
  const free = useSyncExternalStore(store.subscribe, store.get, () => FREE_START);
  return (
    <>
      {free.respawns > 0 && (
        <div
          key={free.respawns}
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 bg-black opacity-0 transition-opacity duration-700 starting:opacity-100 motion-reduce:hidden"
        />
      )}
      <button
        type="button"
        onClick={onFinish}
        aria-label="Дуусгах"
        style={{ left: EDGE_LEFT, top: EDGE_TOP, touchAction: 'manipulation' }}
        className="absolute z-30 inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-white/15 bg-slate-950/75 px-3 text-sm font-semibold text-white transition hover:border-brand/70 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
      >
        <span aria-hidden>✕</span>
        {!isMobile && 'Дуусгах'}
      </button>
      <div
        className="absolute z-10"
        style={
          isMobile
            ? { left: EDGE_LEFT, top: `calc(${EDGE_TOP} + 4.25rem)` }
            : { right: '1.5rem', top: '1.5rem' }
        }
      >
        <FreeMinimap
          map={map}
          store={store}
          sessionRef={sessionRef}
          className={isMobile ? 'w-28' : 'w-64'}
        />
      </div>
      {free.notice && (
        <div
          className={`pointer-events-none absolute inset-x-0 z-10 flex justify-center px-4 ${
            isMobile ? 'top-52 landscape:top-16 landscape:px-36' : 'top-32'
          }`}
        >
          <FreeNotice key={free.notice.id} notice={free.notice} collected={free.stars.length} />
        </div>
      )}
    </>
  );
}
