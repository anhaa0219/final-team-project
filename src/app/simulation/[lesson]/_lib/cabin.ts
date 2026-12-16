// The driver's switches: turn signals, hazard lights, headlights, seat belt and the warning
// triangle. Pure state.

export type Signal = 'left' | 'right' | null;
export type Headlights = 'off' | 'low' | 'high';

export type Cabin = {
  signal: Signal;
  hazard: boolean;
  lights: Headlights;
  belt: boolean;
  triangle: boolean; // the warning triangle is out behind the car
  signalOnSince: number | null; // session time the signal came on
  turnStartHeading: number | null; // heading when the signal came on
  lastHeading: number | null; // heading at the previous step, to see when steering settles
};

export type CabinKey = 'signalLeft' | 'signalRight' | 'hazard' | 'lights' | 'belt' | 'triangle';

export const START_CABIN: Cabin = {
  signal: null,
  hazard: false,
  lights: 'off',
  belt: false,
  triangle: false,
  signalOnSince: null,
  turnStartHeading: null,
  lastHeading: null,
};

const SELF_CANCEL_TURN = Math.PI / 3; // like a real stalk: only a real turn cancels the signal
const SETTLED_RAD = 0.01;
const NEXT_LIGHTS: Record<Headlights, Headlights> = { off: 'low', low: 'high', high: 'off' };

/** Smallest signed difference between two headings, in (-π, π]. */
export function headingDelta(from: number, to: number): number {
  const delta = (to - from) % (Math.PI * 2);
  if (delta > Math.PI) return delta - Math.PI * 2;
  if (delta <= -Math.PI) return delta + Math.PI * 2;
  return delta;
}

function toggleSignal(cabin: Cabin, side: 'left' | 'right', time: number, heading: number): Cabin {
  if (cabin.signal === side) {
    return { ...cabin, signal: null, signalOnSince: null, turnStartHeading: null };
  }
  return { ...cabin, signal: side, signalOnSince: time, turnStartHeading: heading };
}

export function pressCabin(cabin: Cabin, key: CabinKey, time: number, heading: number): Cabin {
  switch (key) {
    case 'signalLeft':
      return toggleSignal(cabin, 'left', time, heading);
    case 'signalRight':
      return toggleSignal(cabin, 'right', time, heading);
    case 'hazard':
      return { ...cabin, hazard: !cabin.hazard };
    case 'lights':
      return { ...cabin, lights: NEXT_LIGHTS[cabin.lights] };
    case 'belt':
      return { ...cabin, belt: !cabin.belt };
    case 'triangle':
      return { ...cabin, triangle: !cabin.triangle };
  }
}

/** Called every physics step: the signal switches itself off once a turn is over. */
export function followCabin(cabin: Cabin, heading: number): Cabin {
  const settled =
    cabin.lastHeading !== null && Math.abs(headingDelta(cabin.lastHeading, heading)) < SETTLED_RAD;
  const next = { ...cabin, lastHeading: heading };
  if (cabin.signal === null || cabin.turnStartHeading === null || !settled) return next;
  if (Math.abs(headingDelta(cabin.turnStartHeading, heading)) < SELF_CANCEL_TURN) return next;
  return { ...next, signal: null, signalOnSince: null, turnStartHeading: null };
}
