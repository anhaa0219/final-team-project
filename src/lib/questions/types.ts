import type { CatalogSign } from '@/lib/questions/signCatalog';

// Зурагтай тестийн асуултын төрлүүд. Координат нь метрээр: x — зүүнээс баруун, z — хойноос урагш.
export type Point = [number, number];
export type PathStep = Point | { q: Point; to: Point };

export type Phase = 'situation' | 'answer';
export type TurnSignal = 'left' | 'right' | 'hazard';
export type CarType =
  'sedan' | 'suv' | 'hatch' | 'truck' | 'bus' | 'moto' | 'tanker' | 'van' | 'artbus' | 'tractor';
export type Passenger = 'helmet' | 'bare'; // мотоциклын зорчигч: малгайтай / малгайгүй
export type Beacon = 'police' | 'blue' | 'yellow' | 'green'; // тусгай гэрлэн дохионы өнгө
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
  beacon?: Beacon; // police төрөлд анхдагч нь улаан/цэнхэр
  answer?: Motion;
};

export type PaintArt =
  | 'text'
  | 'zebra'
  | 'across'
  | 'dashedAcross'
  | 'teeth'
  | 'hatch'
  | 'zigzag'
  | 'triangle'
  | 'box'
  | 'checker';
// Замд будсан дүрс: төв нь (x, z), хэмжээ w×d метр, angle — босоо тэнхлэгээр эргүүлэх (радиан)
export type PaintDef = {
  type: 'paint';
  art: PaintArt;
  x: number;
  z: number;
  w: number;
  d: number;
  y?: number;
  text?: string;
  color?: string;
  angle?: number;
};

export type MarkDef =
  | { type: 'cover'; z0: number; z1: number }
  | {
      type: 'solid' | 'dashed';
      x: number;
      z0: number;
      z1: number;
      flash?: boolean;
      color?: string;
    }
  | PaintDef
  | { type: 'median'; x: number; width: number; z0: number; z1: number };

export type PropDef = { type: 'cone' | 'warning'; x: number; z: number };

export type SignType = 'pedWarn' | 'straightRight' | 'straightLeft' | CatalogSign;
/** One post: a sign, and the plate or second sign under it. */
export type SignBoard = { type: SignType; below?: SignType };
export type SignDef = SignBoard & { x: number; z: number; face: Face; label?: string };
export type ArrowDef = { path: PathStep[]; color: string; phase: Phase; label?: string };

export type CameraDef =
  { driver: string } | { pos: [number, number, number]; look: [number, number, number] };

// 3D үзэгдэл: камер, хөдөлгөөнт оролцогчид, тэмдэглэгээ, тэмдэг, гэрлэн дохио
// Зохицуулагч: face — цээжээрээ харсан тал; pose — forward (баруун гар урагш), sides (гараа хоёр тийш),
// up (гараа дээш), down (гараа доош), point (дохиураа машин руу чиглүүлэх)
export type OfficerPose = 'forward' | 'sides' | 'up' | 'down' | 'point';
export type OfficerDef = { x: number; z: number; face?: Face; pose?: OfficerPose };

export type Scene = {
  camera: CameraDef;
  actors: ActorDef[];
  loop?: number;
  marks?: MarkDef[];
  signs?: SignDef[];
  arrows?: ArrowDef[];
  props?: PropDef[];
  officer?: OfficerDef;
  light?: { ns: LightColor; ew: LightColor; nsArrow?: 'left' | 'right' };
};

export type Question = {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  tip?: string;
  rule?: string; // ЗХД-ийн заалтын дугаар, жишээ нь '8.19' — legalinfo.mn дээрх эх сурвалж
  topic: number; // цахим шалгалтын сэдвийн дугаар (topics.ts)
  gallery?: SignBoard[]; // зөвхөн тэмдэг асуусан асуулт: 3D биш, албан ёсны зургийг шууд харуулна
} & Partial<Scene>;

export type SceneQuestion = Question & Scene;

// Зурагтай (3D) асуулт мөн эсэх
export function hasScene(question: Question): question is SceneQuestion {
  return Boolean(question.camera && question.actors);
}
