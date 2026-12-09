// Зурагтай тестийн асуултын төрлүүд. Координат нь метрээр: x — зүүнээс баруун, z — хойноос урагш.
export type Point = [number, number];
export type PathStep = Point | { q: Point; to: Point };

export type Phase = 'situation' | 'answer';
export type TurnSignal = 'left' | 'right' | 'hazard';
export type CarType = 'sedan' | 'suv' | 'hatch' | 'truck' | 'bus' | 'moto';
export type Passenger = 'helmet' | 'bare'; // мотоциклын зорчигч: малгайтай / малгайгүй
export type Face = 'south' | 'north' | 'east' | 'west';
export type LightColor = 'red' | 'yellow' | 'green';

export type Motion = {
  path: PathStep[];
  speed?: number;
  delay?: number;
  signal?: TurnSignal;
};

export type ActorDef = Motion & {
  id: string;
  kind: 'car' | 'police' | 'ped';
  color: string;
  carType?: CarType;
  label?: string;
  stroller?: boolean;
  passenger?: Passenger;
  answer?: Motion;
};

export type MarkDef =
  | { type: 'cover'; z0: number; z1: number }
  | { type: 'solid' | 'dashed'; x: number; z0: number; z1: number; flash?: boolean }
  | { type: 'median'; x: number; width: number; z0: number; z1: number };

export type PropDef = { type: 'cone' | 'warning'; x: number; z: number };

export type SignType = 'pedWarn' | 'straightRight';
export type SignDef = { type: SignType; x: number; z: number; face: Face };
export type ArrowDef = { path: PathStep[]; color: string; phase: Phase };

export type CameraDef =
  { driver: string } | { pos: [number, number, number]; look: [number, number, number] };

export type Question = {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  tip: string;
  rule: string;
  topic: number; // цахим шалгалтын сэдвийн дугаар (src/lib/topics.ts) // ЗХД-ийн заалтын дугаар, жишээ нь '8.19' — legalinfo.mn дээрх эх сурвалж
  camera: CameraDef;
  actors: ActorDef[];
  loop?: number;
  marks?: MarkDef[];
  signs?: SignDef[];
  arrows?: ArrowDef[];
  props?: PropDef[];
  officer?: { x: number; z: number };
  light?: { ns: LightColor; ew: LightColor; nsArrow?: 'left' | 'right' };
};
