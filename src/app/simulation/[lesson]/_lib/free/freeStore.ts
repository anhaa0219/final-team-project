// What the free drive's screen shows, written by the course only when something happens.
export type MistakeKind = 'speed' | 'redLight' | 'wrongWay' | 'pedestrian' | 'crash' | 'offRoad';

export type Notice = { id: number; kind: MistakeKind | 'star' | 'allStars' };

export type FreeSnapshot = {
  stars: number[]; // indices of the collected stars
  mistakes: Partial<Record<MistakeKind, number>>;
  notice: Notice | null;
  respawns: number;
  distanceKm: number;
};

export type FreeStore = {
  get: () => FreeSnapshot;
  update: (change: Partial<FreeSnapshot>) => void;
  subscribe: (listener: () => void) => () => void;
};

export const FREE_START: FreeSnapshot = {
  stars: [],
  mistakes: {},
  notice: null,
  respawns: 0,
  distanceKm: 0,
};

export function createFreeStore(): FreeStore {
  let snapshot = FREE_START;
  const listeners = new Set<() => void>();
  return {
    get: () => snapshot,
    update: (change) => {
      snapshot = { ...snapshot, ...change };
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** What to say about each mistake, and the test chapter that teaches it. */
export const MISTAKES: Record<MistakeKind, { title: string; advice: string; chapter: number }> = {
  speed: {
    title: 'Хурд хэтрүүллээ',
    advice: 'Хурдны хязгаарын тэмдгийг хараарай.',
    chapter: 11,
  },
  redLight: {
    title: 'Улаан гэрлээр гарлаа',
    advice: 'Зогсох шугамын өмнө зогсож, ногооныг хүлээнэ.',
    chapter: 7,
  },
  wrongWay: {
    title: 'Эсрэг урсгалд орлоо',
    advice: 'Замын баруун талаар явна.',
    chapter: 10,
  },
  pedestrian: {
    title: 'Явган хүнд зам тавьсангүй',
    advice: 'Гарцан дээр хүн байвал зогсож өнгөрүүлнэ.',
    chapter: 15,
  },
  crash: {
    title: 'Мөргөлөө',
    advice: 'Сул эгнээнд буцааж тавилаа. Зайгаа барьж яваарай.',
    chapter: 23,
  },
  offRoad: {
    title: 'Замаас гарлаа',
    advice: 'Зам дээр буцааж тавилаа. Эргэхийн өмнө хурдаа хасаарай.',
    chapter: 10,
  },
};
