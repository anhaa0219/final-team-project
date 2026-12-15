// Brand-free street cars (CC-BY 4.0, see public/CREDITS.md). Every file is in metres with its
// origin on the ground at the wheelbase centre, its front toward -z, one node per wheel
// (WheelFrontL, …) with its origin on the axle, and a "SteeringWheel" node at the rim centre
// (local +y along the column toward the driver, +z up the rim). All are left-hand drive.

export type StreetCarModel = 'hatchback' | 'sedan' | 'crossover';

type StreetCarSpec = {
  url: string;
  /** Shown to the driver when choosing a car. */
  label: string;
  /** Material recoloured per car; each car gets its own copy. */
  paintMaterial: string;
  tyreRadius: number;
  /** Window materials, cleared when this is the player's car so the road shows through. */
  glassMaterials: string[];
  /** Steering wheel rim centre, car frame. */
  steeringCentre: [number, number, number];
  /** Where the hands hold the rim, metres from its centre. */
  rimGrip: number;
  /** Wing-mirror glass on the driver's side, car frame (the other side is mirrored). */
  wingMirror: [number, number, number];
  /**
   * The model's own mirror glass, measured in the car frame: driver-side wing glass and the
   * interior rear-view glass (centre, then width × height). Live mirror pictures go here.
   */
  mirrorGlass: {
    wing: [number, number, number];
    wingSize: [number, number];
    rear: [number, number, number];
    rearSize: [number, number];
  };
};

export const STREET_CARS: Record<StreetCarModel, StreetCarSpec> = {
  hatchback: {
    url: '/models/car/Hatchback.glb',
    label: 'Жижиг тэрэг',
    paintMaterial: 'Color.002',
    tyreRadius: 0.327,
    glassMaterials: ['Windows.002', 'Glass0031Mtl'],
    steeringCentre: [-0.356, 0.935, -0.464],
    rimGrip: 0.17,
    wingMirror: [-1.02, 1.04, -0.6],
    mirrorGlass: {
      wing: [-0.905, 1.036, -0.693],
      wingSize: [0.15, 0.115],
      rear: [0, 1.288, -0.482],
      rearSize: [0.25, 0.07],
    },
  },
  sedan: {
    url: '/models/car/Sedan.glb',
    label: 'Суудлын тэрэг',
    paintMaterial: 'Meshespaint1Mtl',
    tyreRadius: 0.331,
    glassMaterials: ['Mesheswindows21Mtl', 'MeshesglassR1Mtl', 'Meshesglass0051Mtl'],
    steeringCentre: [-0.36, 0.89, -0.31],
    rimGrip: 0.16,
    wingMirror: [-1.06, 1.0, -0.45],
    mirrorGlass: {
      wing: [-0.904, 1.04, -0.504],
      wingSize: [0.155, 0.12],
      rear: [0, 1.25, -0.33],
      rearSize: [0.25, 0.06],
    },
  },
  crossover: {
    url: '/models/car/Crossover.glb',
    label: 'Жийп',
    paintMaterial: 'M_2023_Lexus_RX450h__Sonic_Silver',
    tyreRadius: 0.408,
    glassMaterials: [
      'M_2023_Lexus_RX450h__CLEARGLASS',
      'M_2023_Lexus_RX450h__CLEARGLASSREAR',
      'M_2023_Lexus_RX450h__Windows',
    ],
    steeringCentre: [-0.37, 1.1, -0.44],
    rimGrip: 0.16,
    wingMirror: [-1.12, 1.23, -0.62],
    mirrorGlass: {
      wing: [-0.982, 1.26, -0.608],
      wingSize: [0.165, 0.13],
      rear: [0, 1.489, -0.447],
      rearSize: [0.25, 0.065],
    },
  },
};

export const STREET_CAR_MODELS = Object.keys(STREET_CARS) as StreetCarModel[];

export function isStreetCarModel(value: unknown): value is StreetCarModel {
  return typeof value === 'string' && Object.hasOwn(STREET_CARS, value);
}

/** A mix for traffic: mostly hatchbacks, as on Ulaanbaatar's streets. */
const TRAFFIC_MIX: StreetCarModel[] = ['hatchback', 'crossover', 'hatchback', 'sedan', 'hatchback'];

export function trafficModel(index: number): StreetCarModel {
  return TRAFFIC_MIX[index % TRAFFIC_MIX.length];
}
