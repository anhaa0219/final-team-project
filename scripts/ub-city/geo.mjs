// Geometry helpers for the Ulaanbaatar bake: lat/lon → metres, the route line, and the
// "straightened" (s, x) frame the backdrop drives in (s: metres along the route, x: to the right).

const ORIGIN = { lat: 47.9175, lon: 106.9175 }; // Sükhbaatar Square
const METRES_PER_LAT = 110540;
const METRES_PER_LON = 111320 * Math.cos((ORIGIN.lat * Math.PI) / 180);
const STEP = 2; // route sample spacing (m)
const SMOOTH = 15; // samples each side of the moving average (±30 m)
export const LANE_OFFSET = 1.75; // OSM draws the carriageway centre; the scene's lanes sit here

/** [east, north] in metres from the square. */
export const toMetres = ({ lat, lon }) => [
  (lon - ORIGIN.lon) * METRES_PER_LON,
  (lat - ORIGIN.lat) * METRES_PER_LAT,
];

function resample(points) {
  const out = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [out[out.length - 1], points[i]];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let d = STEP; d <= length; d += STEP) {
      out.push([a[0] + ((b[0] - a[0]) * d) / length, a[1] + ((b[1] - a[1]) * d) / length]);
    }
  }
  return out;
}

function smooth(points) {
  return points.map((_, i) => {
    let [e, n, count] = [0, 0, 0];
    for (let j = Math.max(0, i - SMOOTH); j <= Math.min(points.length - 1, i + SMOOTH); j++) {
      e += points[j][0];
      n += points[j][1];
      count++;
    }
    return [e / count, n / count];
  });
}

/**
 * The route: one carriageway of an avenue, sampled every 2 m and smoothed, with the distance
 * along it (`s`) and its unit direction at every sample. `points` must run in driving order.
 */
export function buildRoute(points) {
  const samples = smooth(resample(points));
  const s = [0];
  const dir = [];
  for (let i = 1; i < samples.length; i++) {
    const [a, b] = [samples[i - 1], samples[i]];
    s.push(s[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  for (let i = 0; i < samples.length; i++) {
    const [a, b] = [samples[Math.max(0, i - 1)], samples[Math.min(samples.length - 1, i + 1)]];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    dir.push([(b[0] - a[0]) / length, (b[1] - a[1]) / length]);
  }
  return { samples, s, dir, length: s[s.length - 1] };
}

/** Nearest route sample, searched coarsely then finely (the route is long but simple). */
function nearest(route, [e, n]) {
  let best = 0;
  let bestDistance = Infinity;
  const scan = (from, to, step) => {
    for (let i = Math.max(0, from); i < Math.min(route.samples.length, to); i += step) {
      const [se, sn] = route.samples[i];
      const distance = (se - e) ** 2 + (sn - n) ** 2;
      if (distance < bestDistance) [best, bestDistance] = [i, distance];
    }
  };
  scan(0, route.samples.length, 20);
  scan(best - 25, best + 25, 1);
  return best;
}

/** A point in the driving frame: `s` along the route, `x` across it (+ right of travel). */
export function toRouteFrame(route, point) {
  const [e, n] = toMetres(point);
  const i = nearest(route, [e, n]);
  const [se, sn] = route.samples[i];
  const [te, tn] = route.dir[i];
  const along = (e - se) * te + (n - sn) * tn;
  const across = (e - se) * tn - (n - sn) * te; // right of the heading
  return { s: route.s[i] + along, x: across + LANE_OFFSET };
}

/** Densify a lat/lon polyline so the straightening bends it smoothly. */
export function densify(points, maxStep = 8) {
  const out = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const [ea, na] = toMetres(a);
    const [eb, nb] = toMetres(b);
    const parts = Math.ceil(Math.hypot(eb - ea, nb - na) / maxStep);
    for (let k = 1; k <= parts; k++) {
      const t = k / parts;
      out.push({ lat: a.lat + (b.lat - a.lat) * t, lon: a.lon + (b.lon - a.lon) * t });
    }
  }
  return out;
}

/** Signed area in the (x, s) plane; used to keep rings wound the same way. */
export function ringArea(ring) {
  let area = 0;
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    area += a.x * b.s - b.x * a.s;
  }
  return area / 2;
}

/** Drop points that barely change the outline (keeps wall counts down). */
export function simplifyRing(ring, tolerance = 0.35) {
  if (ring.length <= 4) return ring;
  return ring.filter((point, i) => {
    const [a, b] = [ring[(i - 1 + ring.length) % ring.length], ring[(i + 1) % ring.length]];
    const length = Math.hypot(b.x - a.x, b.s - a.s) || 1;
    const offLine =
      Math.abs((b.x - a.x) * (a.s - point.s) - (a.x - point.x) * (b.s - a.s)) / length;
    return offLine > tolerance;
  });
}
