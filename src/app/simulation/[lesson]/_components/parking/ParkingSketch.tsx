import type { ParkingLot, Pose } from '@/lib/simLevels/parking/types';
import { bayLines } from '../../_lib/parking/bayLines';
import { BANNED_PAINTS, PARKED_PAINTS, SOLID_PAINTS } from '../../_lib/parking/paints';
import { CAR_SIZE, taskBays } from '../../_lib/parking/parkingCheck';
import { parkedPoses } from '../../_lib/parking/parkingCourse';

const MARGIN_M = 3;
const DEG = 180 / Math.PI;

/** The car park from above on the briefing card: the free space in green and a good way in. */
export function ParkingSketch({ lot }: { lot: ParkingLot }) {
  const goals = lot.tasks.flatMap((task, index) =>
    task.kind === 'park' && task.isHidden ? [] : taskBays(task).map((bay) => ({ bay, index })),
  );
  // Kerb spaces make a long thin row: show only the free one, its neighbours and the last moves.
  const [first] = lot.tasks;
  const isKerbOnly = first.kind === 'park' && lot.bays.every(({ marking }) => marking === 'box');
  const target = lot.bays.indexOf(taskBays(first)[0]);
  const shown = isKerbOnly
    ? [...lot.bays.slice(target - 1, target + 2), ...lot.guide.slice(1)]
    : [...lot.bays, ...lot.guide];
  const xs = shown.map(({ x }) => x);
  const zs = shown.map(({ z }) => z);
  const centre = {
    x: (Math.min(...xs) + Math.max(...xs)) / 2,
    z: (Math.min(...zs) + Math.max(...zs)) / 2,
  };
  const size =
    Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)) + 2 * MARGIN_M;
  const [start] = lot.guide;
  const place = ({ x, z, heading }: Pose) => `translate(${x} ${z}) rotate(${heading * DEG})`;
  const { halfWidth, halfLength } = CAR_SIZE;
  return (
    <svg
      viewBox={`${centre.x - size / 2} ${centre.z - size / 2} ${size} ${size}`}
      className="h-44 w-44 shrink-0 rounded-2xl bg-black/40 sm:h-52 sm:w-52"
      role="img"
      aria-label="Зогсоолын зураг: ногоон зай руу орох зам"
    >
      <rect x={-3.5} y={-100} width={7} height={200} fill="#3c4048" />
      {lot.asphalt.map(({ minX, maxX, minZ, maxZ }, i) => (
        <rect key={i} x={minX} y={minZ} width={maxX - minX} height={maxZ - minZ} fill="#4b4f57" />
      ))}
      {bayLines(lot.bays).map((line, i) => (
        <rect
          key={i}
          x={-line.width / 2}
          y={-line.length / 2}
          width={line.width}
          height={line.length}
          transform={place(line)}
          fill="#f4f4f0"
        />
      ))}
      {lot.banned?.map(({ bay, look }) => {
        const { width, length } = lot.bays[bay];
        return (
          <rect
            key={bay}
            {...{ x: -width / 2, y: -length / 2, width, height: length }}
            transform={place(lot.bays[bay])}
            fill={BANNED_PAINTS[look]}
            fillOpacity={0.8}
          />
        );
      })}
      {lot.solids?.map(({ minX, maxX, minZ, maxZ, kind, paint }, i) => (
        <rect
          key={i}
          {...{ x: minX, y: minZ, width: maxX - minX, height: maxZ - minZ }}
          fill={paint ?? SOLID_PAINTS[kind]}
        />
      ))}
      {parkedPoses(lot).map((pose, i) => (
        <rect
          key={i}
          x={-halfWidth}
          y={-halfLength}
          width={halfWidth * 2}
          height={halfLength * 2}
          rx={0.5}
          transform={place(pose)}
          fill={PARKED_PAINTS[i % PARKED_PAINTS.length]}
        />
      ))}
      {goals.map(({ bay, index }) => (
        <rect
          key={index}
          x={-bay.width / 2}
          y={-bay.length / 2}
          width={bay.width}
          height={bay.length}
          transform={place(bay)}
          fill="#22ff66"
          fillOpacity={0.45}
          stroke="#22ff66"
          strokeWidth={0.25}
        />
      ))}
      <polyline
        points={lot.guide.map(({ x, z }) => `${x},${z}`).join(' ')}
        fill="none"
        stroke="#ffc400"
        strokeWidth={0.6}
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeDasharray="1.2 1"
      />
      <circle cx={start.x} cy={start.z} r={0.9} fill="#ffffff" />
      {goals.length > 1 &&
        goals.map(({ bay, index }) => (
          <text
            key={index}
            x={bay.x}
            y={bay.z}
            fontSize={size / 14}
            fontWeight={900}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#ffffff"
            stroke="#000000"
            strokeWidth={size / 90}
            paintOrder="stroke"
          >
            {index + 1}
          </text>
        ))}
    </svg>
  );
}
