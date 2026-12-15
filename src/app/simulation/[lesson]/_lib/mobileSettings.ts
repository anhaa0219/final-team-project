// Phone control settings: what the player picked, saved in localStorage. Pure, no React.
import { z } from 'zod';

/** 'auto' follows the frame rate; 0 low, 1 medium, 2 high is a fixed choice. */
export type QualityChoice = 'auto' | 0 | 1 | 2;

// Every field falls back to its default, so old or broken saved data never breaks the game.
const SettingsSchema = z.object({
  steering: z.enum(['buttons', 'wheel', 'tilt']).catch('buttons'),
  autoGas: z.boolean().catch(true),
  hand: z.enum(['right', 'left']).catch('right'),
  haptics: z.boolean().catch(true),
  quality: z.union([z.literal('auto'), z.literal(0), z.literal(1), z.literal(2)]).catch('auto'),
});

export type MobileSettings = z.infer<typeof SettingsSchema>;
export type SteeringMode = MobileSettings['steering'];

export const SETTINGS_KEY = 'zholooch.mobileControls.v1';
export const DEFAULT_SETTINGS: MobileSettings = SettingsSchema.parse({});

export function parseSettings(raw: string | null): MobileSettings {
  if (!raw) return DEFAULT_SETTINGS;
  try {
    return SettingsSchema.parse(JSON.parse(raw));
  } catch {
    return DEFAULT_SETTINGS;
  }
}
