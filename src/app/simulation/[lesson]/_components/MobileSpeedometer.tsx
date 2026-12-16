'use client';
import { selectorLabel, type Selector } from '../_lib/gearbox';

const MAX_KMH = 120;
const START_DEG = -225; // needle angle at 0 km/h (SVG degrees, 0 = pointing right)
const SWEEP_DEG = 270;

type MobileSpeedometerProps = {
  speedKmh: number;
  limitKmh: number;
  selector: Selector;
  gear: number | null;
};

function point(deg: number, radius: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [50 + Math.cos(rad) * radius, 50 + Math.sin(rad) * radius];
}

/** A small analogue dial: ticks every 20 km/h, a red mark at the limit, the gear in the middle. */
export function MobileSpeedometer({ speedKmh, limitKmh, selector, gear }: MobileSpeedometerProps) {
  const toDeg = (kmh: number) => START_DEG + (Math.min(kmh, MAX_KMH) / MAX_KMH) * SWEEP_DEG;
  const [needleX, needleY] = point(toDeg(speedKmh), 36);
  const [limitX, limitY] = point(toDeg(limitKmh), 44);
  const [limitInX, limitInY] = point(toDeg(limitKmh), 36);
  return (
    <svg viewBox="0 0 100 100" className="size-[calc(var(--ctl)*1.5)] drop-shadow" aria-hidden>
      {Array.from({ length: 7 }, (_, i) => {
        const [x1, y1] = point(toDeg(i * 20), 44);
        const [x2, y2] = point(toDeg(i * 20), 38);
        const [tx, ty] = point(toDeg(i * 20), 29);
        return (
          <g key={i}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="white"
              strokeOpacity={0.8}
              strokeWidth={2}
            />
            <text x={tx} y={ty + 3} fontSize={8} fill="white" fillOpacity={0.7} textAnchor="middle">
              {i * 20}
            </text>
          </g>
        );
      })}
      <line x1={limitX} y1={limitY} x2={limitInX} y2={limitInY} stroke="#fb7185" strokeWidth={3} />
      <line
        x1={50}
        y1={50}
        x2={needleX}
        y2={needleY}
        stroke="#ffc400"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <circle cx={50} cy={50} r={4} fill="#ffc400" />
      <text x={50} y={76} fontSize={14} fontWeight={900} fill="white" textAnchor="middle">
        {selectorLabel(selector, gear)}
      </text>
    </svg>
  );
}
