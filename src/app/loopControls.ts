import type { FixedLoop, GameSpeed } from '@/core/fixedLoop';
import type { Action } from '@/input/bindings';

const SPEED_BY_ACTION: Partial<Record<Action, GameSpeed>> = {
  speed1: 1,
  speed2: 2,
  speed3: 3,
};

/** Applies a pause/speed action to the loop. Choosing a speed also resumes the game. */
export function applyLoopAction(loop: FixedLoop, action: Action): void {
  if (action === 'togglePause') {
    loop.paused = !loop.paused;
    return;
  }
  const speed = SPEED_BY_ACTION[action];
  if (speed === undefined) return;
  loop.speed = speed;
  loop.paused = false;
}
