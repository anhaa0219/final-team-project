import type { RouteSketch as Sketch } from '../_lib/routeSketch';

/** Top-down sketch of the level: grey roads, the yellow route, a dot at the start, a flag at the end. */
export function RouteSketch({ sketch }: { sketch: Sketch }) {
  return (
    <svg
      viewBox={sketch.viewBox}
      className="h-40 w-40 rounded-2xl bg-black/40"
      aria-label="Маршрут"
    >
      {sketch.roads.map((road, i) => (
        <rect key={i} {...road} fill="#4b4f57" />
      ))}
      <path
        d={sketch.route}
        fill="none"
        stroke="#ffc400"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <circle cx={sketch.start.x} cy={sketch.start.y} r={3.5} fill="#ffffff" />
      <circle cx={sketch.end.x} cy={sketch.end.y} r={3.5} fill="#22ff66" />
    </svg>
  );
}
