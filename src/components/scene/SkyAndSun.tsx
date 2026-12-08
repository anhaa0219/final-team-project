'use client';
import { Environment } from '@react-three/drei';

export const SUN_DIRECTION: [number, number, number] = [-0.55, 0.62, -0.56];

/**
 * Photographic sky (CC0 HDRI) that also lights every PBR material, plus a matching sun for
 * crisp direct light. Haze colour matches the HDRI horizon.
 */
export function SkyAndSun({
  hazeNear = 180,
  hazeFar = 900,
}: {
  hazeNear?: number;
  hazeFar?: number;
}) {
  return (
    <>
      <Environment files="/env/rural_asphalt_road_1k.hdr" background environmentIntensity={0.9} />
      <fog attach="fog" args={['#c4d1dc', hazeNear, hazeFar]} />
      <hemisphereLight args={['#dfe9f5', '#5f6b3c', 0.35]} />
    </>
  );
}
