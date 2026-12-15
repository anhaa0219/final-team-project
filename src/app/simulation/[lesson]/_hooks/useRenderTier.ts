'use client';
import { createContext, useContext } from 'react';
import { RENDER_TIERS, type RenderTier } from '../_lib/renderTiers';

// Set by DriveCanvas; react-three-fiber carries it into the 3D scene.
export const RenderTierContext = createContext<RenderTier>(RENDER_TIERS[2]);

export function useRenderTier(): RenderTier {
  return useContext(RenderTierContext);
}
