/** One reading of three.js's loading manager (drei `useProgress`) at one animation frame. */
export type LoadInput = { now: number; active: boolean; loaded: number; total: number };

export type LoadState = {
  startedAt: number;
  /** Items already counted before this page mounted (the store is global across pages). */
  baseline: number;
  sawWork: boolean;
  quietSince: number | null;
  framesQuiet: number;
  percent: number;
  done: boolean;
};

/** Nothing queued by then: the assets were already in memory. */
const NOTHING_TO_LOAD_MS = 1500;
/** Loads come in waves (models → city → textures): wait this long after one ends. */
const QUIET_MS = 800;
/** Frames drawn after loading, so shaders are compiled and the scene is on screen. */
const QUIET_FRAMES = 3;
/** Never keep the screen up longer than this, even if a file fails. */
const MAX_MS = 20_000;

export function startLoad(input: LoadInput): LoadState {
  return {
    startedAt: input.now,
    baseline: input.loaded,
    sawWork: input.active,
    quietSince: null,
    framesQuiet: 0,
    percent: 0,
    done: false,
  };
}

const finish = (state: LoadState): LoadState => ({ ...state, percent: 100, done: true });

/** Advances the loading screen by one frame. Percent never goes backwards and stays under 100 until done. */
export function stepLoad(state: LoadState, input: LoadInput): LoadState {
  if (state.done) return state;
  const ownTotal = input.total - state.baseline;
  const ownLoaded = input.loaded - state.baseline;
  const raw = ownTotal > 0 ? Math.round((ownLoaded / ownTotal) * 100) : 0;
  const next: LoadState = {
    ...state,
    sawWork: state.sawWork || input.active || ownTotal > 0,
    percent: Math.max(state.percent, Math.min(99, Math.max(0, raw))),
  };
  const elapsed = input.now - state.startedAt;
  if (elapsed >= MAX_MS) return finish(next);
  if (input.active) return { ...next, quietSince: null, framesQuiet: 0 };
  if (!next.sawWork) return elapsed >= NOTHING_TO_LOAD_MS ? finish(next) : next;

  const quietSince = state.quietSince ?? input.now;
  const framesQuiet = state.quietSince === null ? 0 : state.framesQuiet + 1;
  const settled = input.now - quietSince >= QUIET_MS && framesQuiet >= QUIET_FRAMES;
  return settled ? finish(next) : { ...next, quietSince, framesQuiet };
}

/** The line under the progress bar. */
export function stageText(percent: number): string {
  if (percent < 40) return 'Машин бэлдэж байна…';
  if (percent < 85) return 'Хот байгуулж байна…';
  return 'Бараг бэлэн…';
}
