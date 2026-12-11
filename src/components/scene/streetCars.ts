// Brand-free street cars (CC-BY 4.0, see public/CREDITS.md). Every file is in metres with its
// origin on the ground at the wheelbase centre, its front toward -z, and one node per wheel
// (WheelFrontL, …) with its origin on the axle.

export type StreetCarModel = 'hatchback' | 'sedan' | 'jeep';

type StreetCarSpec = {
  url: string;
  /** Material recoloured per car; each car gets its own copy. */
  paintMaterial: string;
  tyreRadius: number;
};

export const STREET_CARS: Record<StreetCarModel, StreetCarSpec> = {
  hatchback: { url: '/models/car/Hatchback.glb', paintMaterial: 'Color.002', tyreRadius: 0.327 },
  sedan: { url: '/models/car/Sedan.glb', paintMaterial: 'Meshespaint1Mtl', tyreRadius: 0.331 },
  jeep: { url: '/models/car/Jeep.glb', paintMaterial: 'Black_plastic_PL', tyreRadius: 0.407 },
};

/** A mix for traffic: mostly hatchbacks, as on Ulaanbaatar's streets. */
const TRAFFIC_MIX: StreetCarModel[] = ['hatchback', 'jeep', 'hatchback', 'sedan', 'hatchback'];

export function trafficModel(index: number): StreetCarModel {
  return TRAFFIC_MIX[index % TRAFFIC_MIX.length];
}
