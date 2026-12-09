import type { Scene, SignType } from '@/app/tests/_lib/types';

const LABELS = ['А', 'Б', 'В', 'Г', 'Д'];
const GAP = 3.2;
const ROW_Z = 24;

// «Аль тэмдэг…» асуултад: тэмдгүүдийг замын дундуур эгнүүлж, хоёроос олон бол А, Б, В гэж шошголно
export function galleryScene(signs: (SignType | [SignType, SignType])[]): Scene {
  const start = (-(signs.length - 1) * GAP) / 2;
  const width = signs.length * GAP;
  return {
    camera: { pos: [0, 2.3, ROW_Z + 4 + width * 0.55], look: [0, 2.1, ROW_Z] },
    actors: [],
    signs: signs.map((item, index) => ({
      type: Array.isArray(item) ? item[0] : item,
      below: Array.isArray(item) ? item[1] : undefined,
      x: start + index * GAP,
      z: ROW_Z,
      face: 'south',
      label: signs.length > 1 ? LABELS[index] : undefined,
    })),
  };
}
