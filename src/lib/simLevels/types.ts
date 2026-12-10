// Simulation levels as data: road tiles on a 40 m grid, the player's route, other road users and
// the rules checked. Pure types, shared by the level map page and the drive.
import type { OfficerPose, SignType } from '@/lib/questions/types';

export type Dir = 'n' | 'e' | 's' | 'w'; // n = heading 0 = towards -z
export type Cell = [col: number, row: number]; // centre (col * 40, -row * 40)
export type Turn = 'left' | 'straight' | 'right';
export type Axis = 'ns' | 'ew';

/** A sign on the right-hand pavement of traffic going `dir`, at the start of its tile. */
export type TileSign = { type: SignType; dir: Dir };

export type RoadTile = {
  kind: 'road';
  at: Cell;
  axis: Axis;
  lanes?: 1 | 2; // per direction, default 1
  crosswalk?: boolean; // zebra across the middle of the tile
  rail?: boolean; // railway tracks run along this tile (trains use it)
  limitKmh?: number; // speed limit on this tile, default the level's
  signs?: TileSign[];
};

export type CrossTile = {
  kind: 'cross';
  at: Cell;
  control: 'none' | 'light' | 'main' | 'officer';
  mainAxis?: Axis; // with control 'main'
  officer?: OfficerPhase[]; // with control 'officer': his signals in order, the last one held
  lanes?: 1 | 2;
  crosswalks?: boolean; // a zebra on every arm
  signs?: TileSign[];
};

export type Tile = RoadTile | CrossTile;

/** Where a road user starts and which way it turns at each junction it meets. */
export type RouteDef = {
  at: Cell;
  dir: Dir;
  lane?: number; // 0 = rightmost
  turns?: Turn[];
  laneChange?: { afterM: number; lane: number };
};

export type TrafficDef = {
  id: string;
  kind: 'car' | 'bus' | 'truck' | 'train';
  route: RouteDef;
  speedKmh: number;
  delayS?: number; // appears after this many seconds
  startAtPlayerM?: number; // …and once the player is this far along their route (timing that fits any pace)
  stopAtM?: number; // brakes to a stop this far along its route and stays (parked, queued)
  siren?: boolean; // ambulance / fire / police with beacons on: ignores lights, everyone yields
  hazard?: boolean; // hazard lights blinking (broken down, accident)
};

export type WalkerDef = {
  id: string;
  crosswalk: number; // index in the built map's crosswalks
  fromSide: 'left' | 'right'; // as seen by the player at the start
  triggerM?: number; // starts when the player is this close to the crosswalk (default 40)
  delayS?: number; // or after this many seconds
};

export type LightDef = { greenS: number; offsetS: number };

/** One traffic-officer signal. `facing` is the compass direction his chest points to. */
export type OfficerPhase = {
  pose: OfficerPose;
  facing: Dir;
  seconds?: number; // ends after this long…
  untilPlayerM?: number; // …or once the player's front is this far along their route
};

export type RuleId =
  | 'redLight'
  | 'yieldPedestrian'
  | 'yieldVehicle'
  | 'followDistance'
  | 'laneForTurn'
  | 'signal'
  | 'rightLane'
  | 'officerSignal'
  | 'belt' // seat belt on before moving
  | 'headlights' // dipped headlights on at night
  | 'dipBeam'; // no high beam towards oncoming cars

export type GhostFlaw =
  | 'speed'
  | 'noYield'
  | 'runRed'
  | 'tailgate'
  | 'wrongLane'
  | 'noSignal'
  | 'oncomingLane'
  | 'ignoreOfficer' // drives as if the officer were not there (and ignores lights)
  | 'followsLight' // obeys the light instead of the officer
  | 'wrongTurn' // at the first junction: straight → right, left ↔ right
  | 'noStop' // drives past the goal
  | 'noHazard' // stops at the goal without hazard lights
  | 'noBelt'
  | 'noLights' // drives at night with the lights off
  | 'highBeam'; // keeps the high beam on

export type SimLevel = {
  id: string; // '14.2'
  chapter: number;
  position: number;
  title: string;
  task: string; // the briefing: names every rule the level checks
  law: { clause: string | null; text: string }; // ЗХД clause (null if not confirmed) + explanation
  limitKmh: number;
  timeLimitS?: number;
  tiles: Tile[];
  player: RouteDef;
  traffic?: TrafficDef[];
  walkers?: WalkerDef[];
  light?: LightDef;
  rules: RuleId[];
  flaw: GhostFlaw; // the mistake this level teaches
  flawReason: string; // the verdict a driver making that mistake gets
  goal?: StopGoal; // pass by stopping here instead of reaching the end
  night?: boolean;
  towing?: boolean; // the player tows a broken-down car on a rope
};

/** "Stop here": the front of the car within `withinM` of `atM` metres along the player's route. */
export type StopGoal = { atM: number; withinM?: number; hazard?: boolean };
