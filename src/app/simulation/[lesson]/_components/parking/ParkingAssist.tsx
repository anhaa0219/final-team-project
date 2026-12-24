'use client';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import type { SimLevel } from '@/lib/simLevels/types';
import type { ParkingLot } from '@/lib/simLevels/parking/types';
import { bayLines } from '../../_lib/parking/bayLines';
import { PARKED_PAINTS, PASSER_PAINTS } from '../../_lib/parking/paints';
import { checkTask, isParked } from '../../_lib/parking/parkingCheck';
import { isStopped, parkedPoses } from '../../_lib/parking/parkingCourse';
import { drawTopView, VIEW_M } from '../../_lib/parking/topView';
import type { LevelCourse } from '../../_lib/levelCourse';
import type { Session } from '../../_lib/session';
import { useMobileSettings } from '../../_hooks/useMobileSettings';
import { ParkingChecklist, type ParkingStatus } from './ParkingChecklist';

// Upright phones: in the top corner away from the gear lever, which reaches high on short
// screens: under the speed on the left, or under the four buttons for left-handed players.
// On their side: left of the four buttons, the list beside the picture so the lever stays free.
const PHONE_PLACE =
  'w-[8.25rem] rounded-2xl landscape:left-auto landscape:right-[calc(max(0.75rem,env(safe-area-inset-right))+6.5rem)] landscape:top-[max(0.75rem,env(safe-area-inset-top))] landscape:flex landscape:w-auto landscape:flex-row-reverse';
const PHONE_CORNER = {
  right:
    'left-[max(0.75rem,env(safe-area-inset-left))] top-[calc(max(0.75rem,env(safe-area-inset-top))+4.75rem)]',
  left: 'right-[max(0.75rem,env(safe-area-inset-right))] top-[calc(max(0.75rem,env(safe-area-inset-top))+6.5rem)]',
};

const TRAFFIC_PAINT = '#9fb3c8';
const START_STATUS: ParkingStatus = {
  taskIndex: 0,
  isInside: false,
  isStraight: false,
  isRightWay: true,
  isStopped: true,
  secondsLeft: 0,
};

type ParkingAssistProps = {
  sim: SimLevel;
  lot: ParkingLot;
  sessionRef: RefObject<Session<LevelCourse>>;
  isCompact: boolean; // phones: smaller, at the top
};

/**
 * The car's own 360° screen: the view from above, the path ahead and what is still missing.
 * On computers it sits over the gear panel, so the mirrors stay free for reversing.
 */
export function ParkingAssist({ sim, lot, sessionRef, isCompact }: ParkingAssistProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { hand } = useMobileSettings(); // the lever sits on the other side of the wheel
  const [status, setStatus] = useState(START_STATUS);
  const still = useMemo(
    () => ({
      lines: bayLines(lot.bays),
      parked: parkedPoses(lot).map((pose, i) => ({
        ...pose,
        paint: PARKED_PAINTS[i % PARKED_PAINTS.length],
      })),
    }),
    [lot],
  );

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    let frame = 0;
    const draw = () => {
      frame = requestAnimationFrame(draw);
      const { car, course, selector, time } = sessionRef.current;
      const ratio = Math.min(window.devicePixelRatio, 2);
      const width = Math.round(ctx.canvas.clientWidth * ratio);
      const height = Math.round(ctx.canvas.clientHeight * ratio);
      if (ctx.canvas.width !== width) ctx.canvas.width = width;
      if (ctx.canvas.height !== height) ctx.canvas.height = height;
      const { taskIndex, passers } = course.parking ?? { taskIndex: 0, passers: [] };
      const task = lot.tasks[taskIndex];
      const check = checkTask(car, task);
      const traffic = course.world.agents
        .filter((agent) => agent.active && !agent.done)
        .map(({ x, z, heading }) => ({ x, z, heading, paint: TRAFFIC_PAINT }));
      drawTopView(
        ctx,
        {
          lot,
          ...still,
          moving: [
            ...traffic,
            ...passers.flatMap(({ isActive, def, x, z, heading }) =>
              isActive && def.kind === 'car' ? { x, z, heading, paint: PASSER_PAINTS[0] } : [],
            ),
          ],
          people: passers.filter(({ isActive, def }) => isActive && def.kind === 'person'),
          task,
          player: car,
          wheelAngle: car.wheelAngle,
          isReversing: selector === 'R',
          isParked: isParked(check),
        },
        Math.max(width / VIEW_M.width, height / VIEW_M.height),
      );
      const next: ParkingStatus = {
        ...check,
        taskIndex,
        isStopped: isStopped(car),
        secondsLeft: Math.max(0, Math.ceil((sim.timeLimitS ?? 0) - time)),
      };
      setStatus((shown) => (isSame(shown, next) ? shown : next));
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [lot, sessionRef, sim, still]);

  return (
    <div
      className={`pointer-events-none absolute z-10 overflow-hidden border border-brand/40 bg-ink/85 text-white shadow-[0_8px_30px_rgba(0,0,0,0.45)] ${
        isCompact ? `${PHONE_PLACE} ${PHONE_CORNER[hand]}` : 'bottom-48 right-8 w-60 rounded-3xl'
      }`}
    >
      <canvas
        ref={canvas}
        className={`block w-full ${
          isCompact
            ? 'h-[9.5rem] portrait:short:h-[7.5rem] landscape:h-[min(12rem,38dvh)] landscape:w-[7.5rem]'
            : 'h-[min(18rem,30vh)]'
        }`}
        role="img"
        aria-label="Машиныг дээрээс харсан зураг"
      />
      <ParkingChecklist status={status} tasks={lot.tasks} isCompact={isCompact} />
    </div>
  );
}

function isSame(a: ParkingStatus, b: ParkingStatus): boolean {
  return (Object.keys(a) as (keyof ParkingStatus)[]).every((key) => a[key] === b[key]);
}
