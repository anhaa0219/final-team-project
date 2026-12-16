// Simulation levels as data: road tiles on a 40 m grid, the player's route, other road users and
// the rules checked. Pure types, shared by the level map page and the drive.
import type { OfficerPose, SignType } from '@/lib/questions/types';
import type { ParkingLot } from './parking/types';

export type Dir = 'n' | 'e' | 's' | 'w'; // n = heading 0 = towards -z
export type Cell = [col: number, row: number]; // centre (col * 40, -row * 40)
export type Turn = 'left' | 'straight' | 'right';
/** A turn a route can take at a junction: a lane arrow's three, or turning back ('uturn'). */
export type RouteTurn = Turn | 'uturn';
export type Axis = 'ns' | 'ew';

/** A sign on the right-hand pavement of traffic going `dir`, at the start of its tile; `below`
 *  is a plate under it (the shape of a main road that turns, a distance…); `left` puts it on the
 *  left-hand pavement instead (one-way roads). */
export type TileSign = { type: SignType; dir: Dir; below?: SignType; left?: boolean };

export type RoadTile = {
  kind: 'road';
  at: Cell;
  axis: Axis;
  lanes?: 1 | 2 | 3; // per direction, default 1
  crosswalk?: boolean; // zebra across the middle of the tile
  solidLine?: boolean; // solid centre line: no crossing it to pass
  mixedLine?: Dir; // double centre line, dashed on the side of traffic going this way (may cross)
  solidLanes?: boolean; // solid lines between lanes of one direction: no changing lanes
  hatch?: boolean; // a hatched island down the middle: never drive on it or turn across it
  feature?: 'bridge' | 'tunnel'; // the road crosses a river or runs through a tunnel here
  living?: boolean; // a yard street (орон сууцны хороолол): 20 km/h, no passing, walkers first
  rail?: boolean; // railway tracks run along this tile (trains use it)
  limitKmh?: number; // speed limit on this tile, default the level's
  laneLimits?: number[]; // a limit signed over single lanes (index 0 = rightmost), else limitKmh
  minKmh?: number; // minimum speed on this tile (blue "minimum speed" sign)
  signs?: TileSign[];
  oneWay?: Dir; // every lane runs this way (2 × `lanes` lanes on the same width)
  middle?: boolean; // three lanes, two-way: the middle one is shared (overtake, turn left)
  side?: SideStrip; // a 3.5 m strip beyond each edge line (lane index -1)
  busLane?: 'solid' | 'dashed'; // the rightmost lane each way is for route buses only
  surface?: 'dirt' | 'yard'; // unpaved road / a driveway into a yard or a filling station
  busStop?: boolean; // a bus stop at the right kerb of traffic going north / east: zigzag paint
  overpass?: boolean; // another road crosses over the middle of this tile on a bridge deck
  bikeCrossing?: boolean; // a cycle path crosses the middle of this tile (red band)
  slope?: Dir; // a steep hill: the road climbs for traffic going this way (the top: where it ends)
  unmarkedCrossing?: boolean; // people cross mid-tile with no zebra: no paint, no signs
};

/** What lies beyond the edge line: a gravel shoulder, a parking lane or a cycle lane. */
export type SideStrip = 'shoulder' | 'parking' | 'bike';

export type CrossTile = {
  kind: 'cross';
  at: Cell;
  control: 'none' | 'light' | 'main' | 'officer';
  mainAxis?: Axis; // with control 'main'
  officer?: OfficerPhase[]; // with control 'officer': his signals in order, the last one held
  lanes?: 1 | 2 | 3;
  crosswalks?: boolean; // a zebra on every arm
  signs?: TileSign[];
  mainArms?: [Dir, Dir]; // with control 'main': the main road turns, using these two arms
  arrows?: Partial<Record<Dir, Turn[][]>>; // painted lane arrows by travel direction, lane 0 first
  middle?: boolean; // its roads have a shared middle lane
  bend?: boolean; // two arms only: the road just bends here, it is no junction
  round?: boolean; // a roundabout: traffic on the ring goes first
  footway?: boolean; // a driveway: the pavement crosses its yard arm (walkers cross, no paint)
};

export type Tile = RoadTile | CrossTile;

/** Where a road user starts and which way it turns at each junction it meets. */
export type RouteDef = {
  at: Cell;
  dir: Dir;
  lane?: number; // 0 = rightmost
  turns?: RouteTurn[];
  laneChange?: { afterM: number; lane: number }; // lane -1: the side strip (park, shoulder)
  pass?: [number, number]; // drives in the oncoming lane over these route metres (overtaking)
  uTurnAtM?: number; // turns back here (mid-block) and drives home in the other lane
  againstRing?: boolean; // goes round a roundabout's island clockwise, against its arrows
  backInto?: BackInto; // stops on the way and backs into a side road or a yard
};

/** Backing into a road on `side`: the car stops with its centre `atM` metres along the route, backs
 *  round a quarter circle of `radiusM` and `deepM` straight on into it, then drives `then` (from
 *  the point it stands at) or stays there. */
export type BackInto = {
  atM: number;
  side: 'left' | 'right';
  radiusM: number;
  deepM: number;
  then?: RouteDef;
};

export type TrafficDef = {
  id: string;
  kind: 'car' | 'bus' | 'truck' | 'train' | 'bike' | 'works';
  route: RouteDef;
  speedKmh: number;
  delayS?: number; // appears after this many seconds
  startAtPlayerM?: number; // …and once the player is this far along their route (timing that fits any pace)
  stopAtM?: number; // brakes to a stop this far along its route and stays (parked, queued)
  siren?: boolean; // ambulance / fire / police with beacons on: ignores lights, everyone yields
  hazard?: boolean; // hazard lights blinking (broken down, accident)
  goAfterS?: number; // a `stopAtM` queue moves on again after this many seconds
  escort?: boolean; // part of a convoy behind a siren: everyone gives way to it too
  beacon?: boolean; // yellow beacon (works, slow vehicle): no priority at all
  passFirst?: boolean; // its `pass` has priority over oncoming traffic (blue sign)
  keepSide?: 'right' | 'both'; // a works barrier: which side traffic may pass it (sign on it)
  slowPastKmh?: number; // while it stands, pass it no faster than this (police stop, school bus)
};

export type WalkerDef = {
  id: string;
  crosswalk: number; // index in the built map's crosswalks
  fromSide: 'left' | 'right'; // as seen by the player at the start
  triggerM?: number; // starts when the player is this close to the crosswalk (default 40)
  delayS?: number; // or after this many seconds
};

export type LightDef = {
  greenS: number;
  offsetS: number;
  arrow?: 'left' | 'right'; // extra green arrow for north–south approaches while their light is red
  flashing?: boolean; // flashing yellow all the time: the junction is unregulated
};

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
  | 'dipBeam' // no high beam towards oncoming cars
  | 'minSpeed' // not under the tile's minimum speed
  | 'fullStop' // a full stop at the line of a "STOP" sign
  | 'laneArrow' // into a junction only the way the lane's painted arrow points
  | 'busLane' // not in a lane kept for route buses
  | 'shoulder' // not driving along the shoulder
  | 'bikeLane' // not driving along a cycle lane
  | 'middleLane' // the shared middle lane only to overtake or turn left
  | 'yieldOncoming' // round an obstacle only when the oncoming lane is clear
  | 'yieldMerge' // pulling out or changing lanes, let the traffic in that lane go
  | 'keepClear' // never stand in a junction, on a zebra or a level crossing in a jam
  | 'signalOff' // the signal goes off once the lane change is done
  | 'laneLine' // no lane change across a solid line between lanes
  | 'towTriangle' // towing a car whose hazard lights are broken: the triangle on its back first
  | 'towHazard' // the towing car drives without hazard lights (only the towed one runs them)
  | 'slowPast' // past a standing vehicle with `slowPastKmh` no faster than that
  | 'signalMatch' // no signal that does not match the turn (going straight: none at all)
  | 'convoy' // never take a place inside an organized convoy
  | 'sightSpeed' // at night, a speed that can stop within the reach of the headlights
  | 'yieldUphill' // on a steep hill, going down: let the one coming up round an obstacle go
  | 'leaveJunction' // once in a junction, drive on out of it (the light changed meanwhile)
  | 'jamLane' // in a jam, change lanes only to turn, turn back, stop or go round something
  | 'beingPassed' // while being overtaken: no pulling out to pass, no speeding up
  | 'yieldUTurn' // turning back mid-block: nobody coming from ahead or behind
  | 'yieldReverse'; // backing up: nobody coming at the car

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
  | 'badStop' // stops in the first no-stopping stretch instead of the goal
  | 'badOvertake' // passes in the first zone where passing is forbidden
  | 'badUTurn' // turns back in the middle of the first no-U-turn stretch
  | 'crawl' // drives 15 km/h under the minimum speed
  | 'rollStop' // rolls through a "STOP" sign without stopping
  | 'noHazard' // stops at the goal without hazard lights
  | 'noBelt'
  | 'noLights' // drives at night with the lights off
  | 'highBeam' // keeps the high beam on
  | 'badReverse' // backs up in the first stretch where reversing is forbidden
  | 'noTriangle' // stops without putting out the warning triangle
  | 'enterBlocked' // drives into a junction (zebra, crossing) with no room beyond it
  | 'leaveSignal' // leaves the signal on after changing lanes
  | 'darkStop' // switches every light off once standing at the goal
  | 'towHazard' // tows with its own hazard lights on
  | 'noSlow' // passes a standing `slowPastKmh` vehicle at full speed
  | 'falseSignal' // signals right while going straight through a junction
  | 'outrunLights' // at night drives at the road's limit, faster than the dipped beam allows
  | 'againstRing' // goes round the roundabout clockwise, against its arrows
  | 'cutBend' // cuts a bend through the oncoming lane (drives the level's `flawRoute`)
  | 'haltInJunction'; // stops in the middle of the first junction it drives into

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
  questions?: string[]; // test bank ids this level teaches, e.g. '9.39'
  passing?: PassZone[]; // where the oncoming lane may (or may not) be used to pass
  noUTurnM?: Array<[number, number]>; // route stretches where turning back is forbidden
  noReverseM?: Array<[number, number]>; // route stretches where backing up is forbidden
  reverse?: { atM: number; toM: number }; // the careful ghost passes `atM`, then backs to `toM`
  flawRoute?: Partial<RouteDef>; // the flawed ghost drives this instead (wrong lane, turn, way)
  parking?: ParkingLot; // pass by parking in its target bay; replaces the road rules and the route
  capKmh?: number; // the vehicle's own top speed (towing: 40): the lower of it and the road's counts
};

/** Route metres where the front may be in the oncoming lane to pass (allowed) or must not be. */
export type PassZone = { fromM: number; toM: number; allowed: boolean };

/** "Stop here": the front of the car within `withinM` of `atM` metres along the player's route. */
export type StopGoal = {
  atM: number;
  withinM?: number;
  hazard?: boolean;
  bannedM?: Array<[number, number]>; // route stretches where standing still fails (red)
  parkingOnly?: boolean; // only a long stop is forbidden there (2.28, dashed kerb line)
  side?: boolean; // stand on the side strip (shoulder, parking lane), off the carriageway
  triangleM?: number; // then put the warning triangle out (T) this far behind the car
  lightsOn?: boolean; // at night, leave the lights on while standing there
  unmarked?: boolean; // the rules ban the red stretches, no sign does: no signs or yellow kerb line
};
