// The looping "day in the city": each scenario is one mood the backdrop blends into.

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type WeatherIcon = 'sun' | 'cloud' | 'rain' | 'snow' | 'moon';

/** Everything that blends smoothly between two scenarios. Colours are hex strings. */
export type Mood = {
  light: { sky: number; env: number; exposure: number; bloom: number }; // sky = HDRI brightness
  sun: { color: string; intensity: number; elevation: number; azimuth: number }; // degrees
  hemi: { sky: string; ground: string; intensity: number };
  fog: { color: string; near: number; far: number };
  fx: { rain: number; snow: number; wet: number; snowCover: number }; // all 0..1
  city: { night: number; foliage: string; leaves: number; orbit: number }; // leaves 0 = bare
};

export type Scenario = {
  key: string;
  season: Season;
  weather: string;
  icon: WeatherIcon;
  tempC: number;
  street: string;
  hdri: string;
  clock: [number, number]; // minutes after midnight at the start and the end
  mood: Mood;
};

const HDRI = (name: string) => `/env/city/${name}_1k.hdr`;

export const SCENARIOS: Scenario[] = [
  {
    key: 'spring-morning',
    season: 'spring',
    weather: 'Цэлмэг',
    icon: 'sun',
    tempC: 8,
    street: 'Энхтайвны өргөн чөлөө',
    hdri: HDRI('urban_street_01'),
    clock: [7 * 60 + 10, 8 * 60 + 5],
    mood: {
      light: { sky: 1.1, env: 1.2, exposure: 1.1, bloom: 0.15 },
      sun: { color: '#ffe2bd', intensity: 3, elevation: 22, azimuth: -55 },
      hemi: { sky: '#dce8f5', ground: '#6b6a5a', intensity: 0.7 },
      fog: { color: '#c9d3dc', near: 60, far: 330 },
      fx: { rain: 0, snow: 0, wet: 0, snowCover: 0 },
      city: { night: 0, foliage: '#8fbf55', leaves: 1, orbit: 0.5 },
    },
  },
  {
    key: 'summer-noon',
    season: 'summer',
    weather: 'Нартай',
    icon: 'sun',
    tempC: 27,
    street: 'Чингисийн өргөн чөлөө',
    hdri: HDRI('canary_wharf'),
    clock: [12 * 60 + 40, 13 * 60 + 35],
    mood: {
      light: { sky: 1.15, env: 1.25, exposure: 1.1, bloom: 0.12 },
      sun: { color: '#fff6e6', intensity: 3.2, elevation: 58, azimuth: 35 },
      hemi: { sky: '#cfe3ff', ground: '#6f6a5c', intensity: 0.75 },
      fog: { color: '#c6d6e6', near: 80, far: 360 },
      fx: { rain: 0, snow: 0, wet: 0, snowCover: 0 },
      city: { night: 0, foliage: '#4f8a2e', leaves: 1, orbit: -0.2 },
    },
  },
  {
    key: 'autumn-rain',
    season: 'autumn',
    weather: 'Бороотой',
    icon: 'rain',
    tempC: 6,
    street: 'Сөүлийн гудамж',
    hdri: HDRI('potsdamer_platz'),
    clock: [17 * 60 + 50, 18 * 60 + 45],
    mood: {
      light: { sky: 0.55, env: 0.55, exposure: 0.95, bloom: 0.45 },
      sun: { color: '#b9c3cf', intensity: 0.6, elevation: 12, azimuth: -20 },
      hemi: { sky: '#8e99a6', ground: '#3c3d3f', intensity: 0.5 },
      fog: { color: '#7d8792', near: 25, far: 230 },
      fx: { rain: 1, snow: 0, wet: 1, snowCover: 0 },
      city: { night: 0.45, foliage: '#c9772c', leaves: 1, orbit: 0.45 },
    },
  },
  {
    key: 'autumn-night',
    season: 'autumn',
    weather: 'Шөнийн бороо',
    icon: 'rain',
    tempC: 3,
    street: 'Токиогийн гудамж',
    hdri: HDRI('shanghai_bund'),
    clock: [22 * 60 + 15, 23 * 60 + 10],
    mood: {
      light: { sky: 0.9, env: 0.55, exposure: 1.05, bloom: 1.1 },
      sun: { color: '#7d8fbf', intensity: 0.25, elevation: 40, azimuth: 60 },
      hemi: { sky: '#3b4466', ground: '#1b1b20', intensity: 0.35 },
      fog: { color: '#1c2030', near: 20, far: 260 },
      fx: { rain: 0.8, snow: 0, wet: 1, snowCover: 0 },
      city: { night: 1, foliage: '#9a5a22', leaves: 0.9, orbit: 0.3 },
    },
  },
  {
    key: 'winter-day',
    season: 'winter',
    weather: 'Цастай',
    icon: 'snow',
    tempC: -18,
    street: 'Их тойруу',
    hdri: HDRI('snowy_cemetery'),
    clock: [11 * 60 + 20, 12 * 60 + 15],
    mood: {
      light: { sky: 1.1, env: 1.3, exposure: 1.05, bloom: 0.2 },
      sun: { color: '#f2f4ff', intensity: 2.4, elevation: 18, azimuth: -70 },
      hemi: { sky: '#e6eefa', ground: '#c9ced6', intensity: 0.9 },
      fog: { color: '#d5dde6', near: 30, far: 240 },
      fx: { rain: 0, snow: 1, wet: 0.15, snowCover: 1 },
      city: { night: 0, foliage: '#6b5a48', leaves: 0, orbit: -0.22 },
    },
  },
  {
    key: 'winter-night',
    season: 'winter',
    weather: 'Шөнийн цас',
    icon: 'moon',
    tempC: -26,
    street: 'Нарны зам',
    hdri: HDRI('cobblestone_street_night'),
    clock: [20 * 60 + 5, 21 * 60],
    mood: {
      light: { sky: 0.75, env: 0.5, exposure: 1.05, bloom: 1 },
      sun: { color: '#8ea2d6', intensity: 0.3, elevation: 35, azimuth: -30 },
      hemi: { sky: '#2c3550', ground: '#5b5f6a', intensity: 0.4 },
      fog: { color: '#2a2c36', near: 20, far: 230 },
      fx: { rain: 0, snow: 0.7, wet: 0.2, snowCover: 0.9 },
      city: { night: 1, foliage: '#5b4a3a', leaves: 0, orbit: 0.5 },
    },
  },
];

export const SEASON_LABEL: Record<Season, string> = {
  spring: 'Хавар',
  summer: 'Зун',
  autumn: 'Намар',
  winter: 'Өвөл',
};

/** Seconds each scenario stays on screen, and how long the cross-fade into the next one lasts. */
export const SCENARIO_SECONDS = 26;
export const BLEND_SECONDS = 6;
