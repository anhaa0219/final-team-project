import { busUTurnArrow } from '@/lib/questions/questions/busUTurnArrow';
import { emergencyVehicle } from '@/lib/questions/questions/emergencyVehicle';
import { laneChangeOrder } from '@/lib/questions/questions/laneChangeOrder';
import { laneCount } from '@/lib/questions/questions/laneCount';
import { medianUTurn } from '@/lib/questions/questions/medianUTurn';
import { motoHelmet } from '@/lib/questions/questions/motoHelmet';
import { motoPriority } from '@/lib/questions/questions/motoPriority';
import { obstacleBypass } from '@/lib/questions/questions/obstacleBypass';
import { officerRightArm } from '@/lib/questions/questions/officerRightArm';
import { overtakeLane } from '@/lib/questions/questions/overtakeLane';
import { rightTurnPedestrian } from '@/lib/questions/questions/rightTurnPedestrian';
import { roadParticipants } from '@/lib/questions/questions/roadParticipants';
import { stopAtIntersection } from '@/lib/questions/questions/stopAtIntersection';
import { truckEqualRoads } from '@/lib/questions/questions/truckEqualRoads';
import { truckLeftTurn } from '@/lib/questions/questions/truckLeftTurn';
import { truckOvertake } from '@/lib/questions/questions/truckOvertake';
import { twoCarriageways } from '@/lib/questions/questions/twoCarriageways';
import { uTurnSolidLine } from '@/lib/questions/questions/uTurnSolidLine';
import { warningTriangle } from '@/lib/questions/questions/warningTriangle';
import { yellowLight } from '@/lib/questions/questions/yellowLight';
import { BANK } from '@/lib/questions/bank';
import type { Question } from '@/lib/questions/types';

// Гараар бичсэн 3D асуултууд
const HANDMADE: Question[] = [
  laneCount,
  twoCarriageways,
  roadParticipants,
  obstacleBypass,
  medianUTurn,
  motoHelmet,
  emergencyVehicle,
  uTurnSolidLine,
  officerRightArm,
  yellowLight,
  warningTriangle,
  rightTurnPedestrian,
  laneChangeOrder,
  motoPriority,
  overtakeLane,
  truckOvertake,
  stopAtIntersection,
  truckLeftTurn,
  truckEqualRoads,
  busUTurnArrow,
];

// Бүх асуулт сэдвийн дарааллаар: гар 3D асуултууд + JSON сан (текст ба 3D)
export const QUESTIONS: Question[] = [...HANDMADE, ...BANK].sort((a, b) => a.topic - b.topic);
