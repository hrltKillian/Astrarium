/**
 * Fixed-timestep accumulator. The simulation always advances in whole 60 Hz ticks;
 * faster game speeds run more ticks per frame instead of a bigger time step (determinism).
 */
export const TICK_RATE = 60;
export const TICK_MS = 1000 / TICK_RATE;
/** Converts a duration in seconds into whole simulation ticks. */
export function secondsToTicks(seconds: number): number {
  return Math.round(seconds * TICK_RATE);
}

/** Beyond this many ticks in one frame the game slows down instead of freezing. */
export const MAX_TICKS_PER_FRAME = 6;

export type GameSpeed = 1 | 2 | 3;

export interface FixedLoop {
  accumulatorMs: number;
  speed: GameSpeed;
  paused: boolean;
}

export interface FrameAdvance {
  /** Number of simulation ticks to run this frame. */
  ticks: number;
  /** Progress towards the next tick, in [0, 1], used to interpolate rendering. */
  alpha: number;
}

export function createFixedLoop(): FixedLoop {
  return { accumulatorMs: 0, speed: 1, paused: false };
}

export function advanceFrame(loop: FixedLoop, elapsedMs: number): FrameAdvance {
  if (loop.paused) return { ticks: 0, alpha: loop.accumulatorMs / TICK_MS };

  loop.accumulatorMs += elapsedMs * loop.speed;
  const ticks = Math.min(Math.floor(loop.accumulatorMs / TICK_MS), MAX_TICKS_PER_FRAME);
  // Drop any backlog beyond one tick so a long freeze never triggers a catch-up burst.
  loop.accumulatorMs = Math.min(loop.accumulatorMs - ticks * TICK_MS, TICK_MS);
  return { ticks, alpha: loop.accumulatorMs / TICK_MS };
}
