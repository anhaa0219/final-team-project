import { busUTurnArrow } from '@/app/tests/_lib/questions/busUTurnArrow';
import { emergencyVehicle } from '@/app/tests/_lib/questions/emergencyVehicle';
import { laneChangeOrder } from '@/app/tests/_lib/questions/laneChangeOrder';
import { laneCount } from '@/app/tests/_lib/questions/laneCount';
import { medianUTurn } from '@/app/tests/_lib/questions/medianUTurn';
import { motoHelmet } from '@/app/tests/_lib/questions/motoHelmet';
import { motoPriority } from '@/app/tests/_lib/questions/motoPriority';
import { obstacleBypass } from '@/app/tests/_lib/questions/obstacleBypass';
import { officerRightArm } from '@/app/tests/_lib/questions/officerRightArm';
import { overtakeLane } from '@/app/tests/_lib/questions/overtakeLane';
import { rightTurnPedestrian } from '@/app/tests/_lib/questions/rightTurnPedestrian';
import { roadParticipants } from '@/app/tests/_lib/questions/roadParticipants';
import { stopAtIntersection } from '@/app/tests/_lib/questions/stopAtIntersection';
import { truckEqualRoads } from '@/app/tests/_lib/questions/truckEqualRoads';
import { truckLeftTurn } from '@/app/tests/_lib/questions/truckLeftTurn';
import { truckOvertake } from '@/app/tests/_lib/questions/truckOvertake';
import { twoCarriageways } from '@/app/tests/_lib/questions/twoCarriageways';
import { uTurnSolidLine } from '@/app/tests/_lib/questions/uTurnSolidLine';
import { warningTriangle } from '@/app/tests/_lib/questions/warningTriangle';
import { yellowLight } from '@/app/tests/_lib/questions/yellowLight';
import type { Question } from '@/app/tests/_lib/types';

// ЗХД-ийн цахим шалгалтын зурагтай асуултууд (сэдвийн дарааллаар), 3D хэлбэрээр
export const QUESTIONS: Question[] = [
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
