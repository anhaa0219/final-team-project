// What every rule sees in one physics step.
import type { Dir, SimLevel } from '@/lib/simLevels/types';
import type { Cabin } from '../cabin';
import type { LaneSpot } from '../map/surface';
import type { World } from '../traffic/world';
import type { VehicleState } from '../vehicle';

export type RuleState = {
  limitKmh: number | null; // the limit of the road the car was on last step
  slowDownS: number; // time left to brake after a sign lowered the limit
  slowS: number; // under the minimum speed
  wrongWayS: number;
  tailgateS: number;
  leftLaneS: number;
  stoppedS: number; // how long the car has stood still
  darkS: number; // driving at night with the lights off
  glareS: number; // high beam towards an oncoming car
  front: number; // front of the car along the planned route, last step
  lane: LaneSpot | null; // last lane the car was in outside a junction box
  inBox: string | null; // the junction box the car is in
  turnedBack: boolean; // has faced against the way the level starts (a U-turn)
  haltedAt: string | null; // the last connector whose "STOP" line the car stood at
  stripM: number; // metres driven along a side strip (shoulder, cycle lane) in one go
  busS: number; // in a bus lane
  middleS: number; // in the shared middle lane with no reason
  jamS: number; // standing in a junction, on a zebra or a level crossing
  idleSignalS: number; // signal on with no turn or lane change coming
  barriersPassed: string[]; // works barriers already judged for the side passed
  sightS: number; // at night, faster than the headlights' reach allows
  boxS: number; // standing still inside a junction box
  overtakenKmh: number | null; // own speed when someone started overtaking the car
  uTurnChecked: boolean; // the start of a mid-block U-turn has been judged
};

export const START_RULES: RuleState = {
  limitKmh: null,
  slowDownS: 0,
  slowS: 0,
  wrongWayS: 0,
  tailgateS: 0,
  leftLaneS: 0,
  stoppedS: 0,
  darkS: 0,
  glareS: 0,
  front: 0,
  lane: null,
  inBox: null,
  turnedBack: false,
  haltedAt: null,
  stripM: 0,
  busS: 0,
  middleS: 0,
  jamS: 0,
  idleSignalS: 0,
  barriersPassed: [],
  sightS: 0,
  boxS: 0,
  overtakenKmh: null,
  uTurnChecked: false,
};

export type RuleContext = {
  world: World;
  level: SimLevel;
  car: VehicleState;
  cabin: Cabin;
  dt: number;
  front: number; // front of the car along the planned route, now
  lane: LaneSpot | null; // lane under the car now (null in a box or off the road)
  routeDir: Dir; // the direction the route runs here
};

/** Did the front pass `mark` (metres along the route) during this step? */
export function crossed(ctx: RuleContext, state: RuleState, mark: number): boolean {
  return state.front < mark && ctx.front >= mark;
}

/** A rule looks at one step and returns the reason it failed, or null. It may update `state`. */
export type Rule = (ctx: RuleContext, state: RuleState) => string | null;
