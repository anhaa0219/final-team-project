import type { CatalogSign } from '@/lib/questions/signCatalog';

// Зурагтай тестийн асуултын төрлүүд. Координат нь метрээр: x — зүүнээс баруун, z — хойноос урагш.
export type Point = [number, number];
export type PathStep = Point | { q: Point; to: Point };

export type Phase = 'situation' | 'answer';
export type TurnSignal = 'left' | 'right' | 'hazard';
export type CarType =
  | 'sedan'
  | 'suv'
  | 'hatch'
  | 'truck'
  | 'bus'
  | 'moto'
  | 'tanker'
  | 'van'
  | 'artbus'
  | 'tractor'
  | 'train';
export type Passenger = 'helmet' | 'bare'; // мотоциклын зорчигч: малгайтай / малгайгүй
export type Beacon = 'police' | 'blue' | 'yellow' | 'green'; // тусгай гэрлэн дохионы өнгө
export type Face = 'south' | 'north' | 'east' | 'west';
export type LightColor = 'red' | 'yellow' | 'green';

export type Motion = {
  path: PathStep[];
  speed?: number;
  delay?: number;
  signal?: TurnSignal;
  reverse?: boolean; // ухарч байгаа: явах чигийнхээ эсрэг харна
};

export type ActorDef = Motion & {
  id: string;
  kind: 'car' | 'police' | 'ped';
  color: string;
  carType?: CarType;
  label?: string;
  stroller?: boolean;
  passenger?: Passenger;
  y?: number; // гүүрэн дээгүүр яваа машин: замын гадаргуугийн өндөр
  beacon?: Beacon; // police төрөлд анхдагч нь улаан/цэнхэр
  answer?: Motion;
  beam?: 'low' | 'high'; // SPIKE
  rearSign?: string; // SPIKE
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
  | { type: 'cover'; z0: number; z1: number; surface?: 'dirt' } // dirt — шороон зам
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

// Жижиг зүйл нь (x, z) цэг дээр; талбай (станц, дэлгүүр …) нь x-ийн тэмдгээр замын баруун/зүүн талд
export type LotType = 'fuel' | 'shop' | 'school' | 'yard';
export type PropType = 'cone' | 'warning' | 'barrier' | 'island' | 'busStop' | LotType;
export type PropDef = { type: PropType; x: number; z: number };

// Үзэгдлийн газар: заагаагүй бол хотын дөрвөн замын уулзвар
export type PlaceDef =
  | { type: 'street' | 'roundabout' | 'overpass' | 'tunnel' | 'country' }
  | { type: 'motorway'; gap?: boolean } // gap — тусгаарлах зурвасын завсар
  | { type: 'townEdge'; entering?: boolean } // хойд тал нь хотын гадна; entering — өмнөд тал нь
  | { type: 'bridge'; narrow?: boolean }
  | { type: 'railway'; barrier?: 'open' | 'closing' | 'closed'; lights?: 'off' | 'red' };

export type SignType = 'pedWarn' | 'straightRight' | 'straightLeft' | CatalogSign;
/** One post: a sign, and the plate or second sign under it. */
export type SignBoard = { type: SignType; below?: SignType };
// over — зөвхөн нэг эгнээний тэмдэг: x эгнээний дээр, замын захын тулгуураас өлгөнө
export type SignDef = SignBoard & {
  x: number;
  z: number;
  face: Face;
  label?: string;
  over?: boolean;
};
export type ArrowDef = { path: PathStep[]; color: string; phase: Phase; label?: string };

export type CameraDef =
  { driver: string } | { pos: [number, number, number]; look: [number, number, number] };

// 3D үзэгдэл: камер, хөдөлгөөнт оролцогчид, тэмдэглэгээ, тэмдэг, гэрлэн дохио
// Зохицуулагч: face — цээжээрээ харсан тал; pose — forward (баруун гар урагш), sides (гараа хоёр тийш),
// up (гараа дээш), down (гараа доош), point (дохиураа машин руу чиглүүлэх)
export type OfficerPose = 'forward' | 'sides' | 'up' | 'down' | 'point';
export type OfficerDef = { x: number; z: number; face?: Face; pose?: OfficerPose };

export type Scene = {
  night?: boolean; // SPIKE
  place?: PlaceDef;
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
