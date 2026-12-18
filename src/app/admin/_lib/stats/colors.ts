// Chart colours for the dark admin page (surface ≈ #17181b). The categorical set was checked with
// the dataviz palette validator (lightness band, chroma, colour-blind and normal-vision separation,
// 3:1 contrast) in the order the bars use it. Text never takes these colours.

/** One series: the Жолооч brand yellow. */
export const SERIES = '#ffc400';

/** Recency, newest → oldest: one hue, light → dark (validated as an ordinal ramp). */
export const RECENCY = ['#ffd54a', '#e0a400', '#a87800', '#6b5a2e'] as const;

export const CATEGORY = {
  yellow: '#c29200',
  violet: '#9887ef',
  orange: '#e76624',
  blue: '#338ced',
  magenta: '#e24d8b',
  green: '#0aac23',
  /** Context ("free", "cancelled"): a neutral gray, not a series hue. */
  gray: '#4a4e57',
} as const;

/** Label colour inside a filled block: near-black on the light fills, white on the rest. */
export function inkOn(fill: string): string {
  const light: string[] = [SERIES, ...RECENCY.slice(0, 2), CATEGORY.yellow, CATEGORY.orange];
  return light.includes(fill) ? '#0b0b0d' : '#ffffff';
}
