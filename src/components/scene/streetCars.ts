// Brand-free street cars (CC-BY 4.0, see public/CREDITS.md). Every file is in metres with its
// origin on the ground at the wheelbase centre, its front toward -z, one node per wheel
// (WheelFrontL, …) with its origin on the axle, and a "SteeringWheel" node at the rim centre
// (local +y along the column toward the driver, +z up the rim). All are left-hand drive.

export type StreetCarModel = 'hatchback' | 'sedan' | 'crossover';

type Point = [number, number, number];
/** A flat mirror glass of the model, car frame: centre, size across the glass, and the way it faces. */
export type MirrorGlass = { centre: Point; width: number; height: number; normal: Point };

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
  /** The wing mirrors' and the rear-view mirror's glass, measured from the model. */
  mirrorGlass: { left: MirrorGlass; right: MirrorGlass; rear: MirrorGlass };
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
    mirrorGlass: {
      left: {
        centre: [-0.906, 1.036, -0.693],
        width: 0.173,
        height: 0.123,
        normal: [0.431, 0.027, 0.902],
      },
      right: {
        centre: [0.906, 1.036, -0.693],
        width: 0.173,
        height: 0.123,
        normal: [-0.431, 0.027, 0.902],
      },
      rear: {
        centre: [-0.002, 1.288, -0.482],
        width: 0.267,
        height: 0.075,
        normal: [-0.188, -0.073, 0.98],
      },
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
    mirrorGlass: {
      left: {
        centre: [-0.904, 1.04, -0.504],
        width: 0.176,
        height: 0.13,
        normal: [0.333, -0.016, 0.943],
      },
      right: {
        centre: [0.904, 1.04, -0.504],
        width: 0.176,
        height: 0.13,
        normal: [-0.333, -0.016, 0.943],
      },
      rear: {
        centre: [0, 1.251, -0.33],
        width: 0.249,
        height: 0.055,
        normal: [-0.215, -0.007, 0.977],
      },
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
    mirrorGlass: {
      left: {
        centre: [-0.982, 1.26, -0.609],
        width: 0.194,
        height: 0.14,
        normal: [0.38, 0.05, 0.92],
      },
      right: {
        centre: [0.986, 1.262, -0.589],
        width: 0.194,
        height: 0.143,
        normal: [-0.54, 0.04, 0.84],
      },
      rear: {
        centre: [0.006, 1.495, -0.44],
        width: 0.248,
        height: 0.058,
        normal: [0, -0.037, 0.999],
      },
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
