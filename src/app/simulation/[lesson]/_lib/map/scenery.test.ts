import { describe, expect, it } from 'vitest';
import { plus, withRows, column } from '@/lib/simLevels/tiles';
import { CHAPTER_7 } from '@/lib/simLevels/chapter07';
import { CHAPTER_14 } from '@/lib/simLevels/chapter14';
import { CHAPTER_15 } from '@/lib/simLevels/chapter15';
import { laneArrows } from './arrows';
import { buildMap } from './buildMap';
import { cityLots, streetLamps, streetTrees } from './cityLots';
import { DIR_HEADING } from './geometry';
import { kerbSegments } from './kerbs';
import { markingRects, yieldTeeth } from './markings';
import { routePath } from './route';
import { lightPosts, signSpots, walkerPosts } from './props';
import { onAsphalt } from './surface';

const junction = buildMap(plus(2, { control: 'light', crosswalks: true }), 60);
const avenue = buildMap(withRows(column([0, 1, 2], { lanes: 2 }), [1], { crosswalk: true }), 60);

describe('markingRects', () => {
  it('paints only on the asphalt', () => {
    for (const rect of [...markingRects(junction), ...markingRects(avenue)]) {
      expect(
        onAsphalt(junction, rect.x, rect.z, 0.01) || onAsphalt(avenue, rect.x, rect.z, 0.01),
      ).toBe(true);
    }
  });

  it('draws a stop line on every approach and stripes on every crosswalk', () => {
    const rects = markingRects(junction);
    expect(rects.filter((r) => r.kind === 'stop')).toHaveLength(4);
    expect(rects.filter((r) => r.kind === 'zebra').length).toBeGreaterThanOrEqual(4 * 6);
  });

  it('draws a solid centre line as one strip the length of the tile', () => {
    const solid = buildMap(withRows(column([0, 1, 2]), [1], { solidLine: true }), 60);
    const centre = markingRects(solid).filter(
      (r) => r.kind === 'line' && Math.abs(r.x) < 0.5 && Math.abs(r.z + 40) < 20,
    );
    expect(centre).toHaveLength(1);
    expect(centre[0].sz).toBeCloseTo(40);
  });

  it('keeps the junction box free of lane lines', () => {
    const inBox = markingRects(junction).filter(
      (r) => r.kind === 'line' && Math.abs(r.x) < 4.5 && Math.abs(r.z + 80) < 4.5,
    );
    expect(inBox).toEqual([]);
  });
});

describe('approach and edge lines', () => {
  const lines = (map: ReturnType<typeof buildMap>) =>
    markingRects(map).filter((r) => r.kind === 'line');
  const onTile1 = (r: { z: number }, from: number, to: number) => r.z > from && r.z < to;

  it('lengthens the dashes over the last 20 m before a junction', () => {
    const map = buildMap(plus(2, { control: 'none' }), 60);
    const centre = lines(map).filter((r) => Math.abs(r.x) < 0.01);
    expect(centre.some((r) => onTile1(r, -60, -40) && r.sz === 6)).toBe(true);
    expect(centre.filter((r) => onTile1(r, -40, -20)).every((r) => r.sz === 3)).toBe(true);
  });

  it('lengthens only the lane line of the traffic heading into the junction', () => {
    const map = buildMap(plus(2, { control: 'none' }, { lanes: 2 }), 60);
    const near = lines(map).filter((r) => onTile1(r, -60, -40));
    expect(near.filter((r) => Math.abs(r.x - 3.5) < 0.01).some((r) => r.sz === 6)).toBe(true);
    expect(near.filter((r) => Math.abs(r.x + 3.5) < 0.01).every((r) => r.sz === 3)).toBe(true);
  });

  it('runs a solid edge line inside both edges of a road', () => {
    const edges = lines(buildMap(column([0]), 60)).filter(
      (r) => Math.abs(Math.abs(r.x) - 3.25) < 0.01,
    );
    expect(edges.map((r) => r.sz)).toEqual([40, 40]);
    const wide = lines(buildMap(column([0], { lanes: 2 }), 60));
    expect(wide.filter((r) => Math.abs(Math.abs(r.x) - 6.75) < 0.01)).toHaveLength(2);
  });

  it('edges the junction arms but not the junction mouth', () => {
    const map = buildMap(plus(2, { control: 'light' }), 60);
    const armEdges = lines(map).filter(
      (r) => Math.abs(Math.abs(r.x) - 3.25) < 0.01 && r.z < -60 && r.z > -100,
    );
    expect(armEdges.length).toBeGreaterThan(0);
    for (const r of armEdges) expect(Math.abs(r.z + 80) - r.sz / 2).toBeGreaterThanOrEqual(4.49);
  });
});

describe('city around the level', () => {
  const maps = [junction, avenue, buildMap(CHAPTER_14[1].tiles, 60)];
  const ring = (lot: { p: number[] }) =>
    Array.from({ length: lot.p.length / 2 }, (_, i) => ({
      x: lot.p[i * 2] / 10,
      z: -lot.p[i * 2 + 1] / 10,
    }));
  const box = (lot: { p: number[] }) => {
    const points = ring(lot);
    const xs = points.map((p) => p.x);
    const zs = points.map((p) => p.z);
    return {
      minX: Math.min(...xs),
      maxX: Math.max(...xs),
      minZ: Math.min(...zs),
      maxZ: Math.max(...zs),
    };
  };
  const gap = (p: { x: number; z: number }, r: ReturnType<typeof box>) =>
    Math.hypot(Math.max(r.minX - p.x, 0, p.x - r.maxX), Math.max(r.minZ - p.z, 0, p.z - r.maxZ));

  it('keeps buildings off the road and the pavement', () => {
    for (const map of maps) {
      for (const lot of cityLots(map, 7)) {
        const r = box(lot);
        for (const p of [...ring(lot), { x: (r.minX + r.maxX) / 2, z: (r.minZ + r.maxZ) / 2 }]) {
          expect(onAsphalt(map, p.x, p.z, 4)).toBe(false);
        }
      }
    }
  });

  it('never stands on a sign, a light post or a crosswalk', () => {
    for (const map of maps) {
      const posts = [...signSpots(map), ...lightPosts(map), ...walkerPosts(map)];
      const lots = cityLots(map, 7).map(box);
      const spots = [...streetTrees(map, 7), ...streetLamps(map)];
      for (const post of posts) {
        for (const lot of lots) expect(gap(post, lot)).toBeGreaterThanOrEqual(2);
        for (const spot of spots)
          expect(Math.hypot(spot.x - post.x, spot.z - post.z)).toBeGreaterThanOrEqual(2);
      }
      for (const zebra of map.crosswalks) {
        for (const spot of spots) {
          const along =
            zebra.axis === 'ew' ? Math.abs(spot.x - zebra.x) : Math.abs(spot.z - zebra.z);
          const across =
            zebra.axis === 'ew' ? Math.abs(spot.z - zebra.z) : Math.abs(spot.x - zebra.x);
          expect(along > zebra.halfLength + 3 || across > zebra.depth / 2 + 3).toBe(true);
        }
      }
    }
  });

  it('lines the pavement with trees and lamps', () => {
    for (const map of maps) {
      for (const spot of [...streetTrees(map, 7), ...streetLamps(map)]) {
        expect(onAsphalt(map, spot.x, spot.z, 1.5)).toBe(false);
        expect(onAsphalt(map, spot.x, spot.z, 4)).toBe(true);
      }
    }
    expect(streetTrees(junction, 7).length).toBeGreaterThan(4);
    expect(streetLamps(junction).length).toBeGreaterThan(4);
  });

  it('is the same city for the same seed', () => {
    expect(cityLots(junction, 3)).toEqual(cityLots(junction, 3));
    expect(cityLots(junction, 3).length).toBeGreaterThan(10);
  });
});

describe('kerbSegments', () => {
  it('edges the asphalt and never crosses the route', () => {
    const route = routePath(junction, { at: [0, 0], dir: 'n' });
    for (const map of [junction, avenue]) {
      for (const kerb of kerbSegments(map)) {
        const mid = { x: (kerb.x1 + kerb.x2) / 2, z: (kerb.z1 + kerb.z2) / 2 };
        const length = Math.hypot(kerb.x2 - kerb.x1, kerb.z2 - kerb.z1);
        const normal = { x: (kerb.z2 - kerb.z1) / length, z: -(kerb.x2 - kerb.x1) / length };
        const sides = [1, -1].map((s) =>
          onAsphalt(map, mid.x + normal.x * 0.3 * s, mid.z + normal.z * 0.3 * s, 0),
        );
        expect(sides.filter(Boolean)).toHaveLength(1);
      }
    }
    for (const kerb of kerbSegments(junction)) {
      for (const p of route.points) {
        expect(distanceToSegment(p, kerb)).toBeGreaterThan(0.2);
      }
    }
    expect(kerbSegments(junction).length).toBeGreaterThan(8);
  });
});

describe('laneArrows', () => {
  it('follows the lane rule', () => {
    const wide = buildMap(plus(2, { control: 'light' }, { lanes: 2 }), 60);
    const north = laneArrows(wide).filter((a) => Math.abs(a.heading - DIR_HEADING.n) < 1e-6);
    expect(north.map((a) => a.turns)).toEqual([
      ['straight', 'right'],
      ['left', 'straight'],
    ]);
    const single = buildMap(plus(2, { control: 'none' }), 60);
    const one = laneArrows(single).filter((a) => Math.abs(a.heading - DIR_HEADING.n) < 1e-6);
    expect(one.map((a) => a.turns)).toEqual([['left', 'straight', 'right']]);
    for (const arrow of [...laneArrows(wide), ...laneArrows(single)]) {
      expect(onAsphalt(wide, arrow.x, arrow.z, 0) || onAsphalt(single, arrow.x, arrow.z, 0)).toBe(
        true,
      );
    }
  });
});

describe('yieldTeeth', () => {
  it('sits only where a give-way sign is', () => {
    const teeth = yieldTeeth(buildMap(CHAPTER_14[1].tiles, 60));
    expect(new Set(teeth.map((t) => t.dir))).toEqual(new Set(['n', 's']));
    expect(yieldTeeth(junction)).toEqual([]);
  });

  it('follows the automatic give-way signs too', () => {
    const teeth = yieldTeeth(buildMap(plus(2, { control: 'main', mainAxis: 'ns' }), 60));
    expect(new Set(teeth.map((t) => t.dir))).toEqual(new Set(['e', 'w']));
  });
});

function distanceToSegment(
  p: { x: number; z: number },
  s: { x1: number; z1: number; x2: number; z2: number },
) {
  const dx = s.x2 - s.x1;
  const dz = s.z2 - s.z1;
  const t = Math.max(0, Math.min(1, ((p.x - s.x1) * dx + (p.z - s.z1) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(p.x - (s.x1 + t * dx), p.z - (s.z1 + t * dz));
}

describe('light and walker posts', () => {
  it('puts a near and a far post on the pavement for every approach', () => {
    const posts = lightPosts(buildMap(plus(2, { control: 'light' }), 60));
    expect(posts).toHaveLength(8);
    expect(posts.filter((p) => p.near)).toHaveLength(4);
    for (const post of posts) expect(onAsphalt(junction, post.x, post.z, 0)).toBe(false);
  });

  it('puts a pedestrian light at both ends of every junction crosswalk', () => {
    const posts = walkerPosts(junction);
    expect(posts).toHaveLength(8);
    for (const post of posts) expect(onAsphalt(junction, post.x, post.z, 0)).toBe(false);
  });
});

describe('signSpots', () => {
  it('puts a crosswalk sign before both sides of a crosswalk', () => {
    const map = buildMap(CHAPTER_15[0].tiles, 60);
    const zebraSigns = signSpots(map).filter((s) => s.type === 'crosswalk');
    expect(zebraSigns).toHaveLength(2);
    expect(zebraSigns.map((s) => s.face).sort()).toEqual(['north', 'south']);
    for (const sign of zebraSigns) expect(onAsphalt(map, sign.x, sign.z, 0)).toBe(false);
  });

  it('stands on the right of the traffic that reads it', () => {
    const map = buildMap(CHAPTER_14[1].tiles, 60);
    const giveWay = signSpots(map).find((s) => s.type === 'giveWay' && s.face === 'south');
    expect(giveWay?.x).toBeGreaterThan(0);
  });

  it('keeps clear of the light posts', () => {
    const map = buildMap(plus(2, { control: 'light', crosswalks: true }), 60);
    const posts = lightPosts(map);
    for (const sign of signSpots(map)) {
      for (const post of posts)
        expect(Math.hypot(sign.x - post.x, sign.z - post.z)).toBeGreaterThan(1.5);
    }
    expect(signSpots(map).length).toBeGreaterThan(0);
  });
});

describe('officer junctions', () => {
  it('get light posts only when the level has lights', () => {
    const map = buildMap(CHAPTER_7[0].tiles, 60);
    expect(lightPosts(map, false)).toEqual([]);
    expect(lightPosts(map, true)).toHaveLength(8);
  });
});
