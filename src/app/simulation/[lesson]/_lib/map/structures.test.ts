import { describe, expect, it } from 'vitest';
import type { Tile } from '@/lib/simLevels/types';
import { buildMap } from './buildMap';
import { cityLots } from './cityLots';
import { cellCentre } from './geometry';
import { inStructure, structuresOf } from './structures';

const tiles: Tile[] = [0, 1, 2, 3, 4].map((row) => ({
  kind: 'road',
  at: [0, row],
  axis: 'ns',
  ...(row === 1 ? { feature: 'bridge' as const } : row === 3 ? { feature: 'tunnel' as const } : {}),
}));
const map = buildMap(tiles, 60);

describe('bridges and tunnels', () => {
  it('lists every bridge and tunnel tile', () => {
    expect(structuresOf(map).map((s) => s.kind)).toEqual(['bridge', 'tunnel']);
  });

  it('keeps the river beside a bridge and the hill round a tunnel free', () => {
    const bridge = cellCentre([0, 1]);
    const tunnel = cellCentre([0, 3]);
    const plain = cellCentre([0, 2]);
    expect(inStructure(map, { x: bridge.x + 30, z: bridge.z })).toBe(true);
    expect(inStructure(map, { x: tunnel.x - 12, z: tunnel.z })).toBe(true);
    expect(inStructure(map, { x: plain.x + 30, z: plain.z })).toBe(false);
  });

  it('puts no building on the river', () => {
    const bridge = cellCentre([0, 1]);
    for (const building of cityLots(map, 1)) {
      const zs = building.p.filter((_, i) => i % 2 === 1).map((v) => -v / 10);
      const isAcross = Math.max(...zs) > bridge.z - 20 && Math.min(...zs) < bridge.z + 20;
      expect(isAcross).toBe(false);
    }
  });
});
