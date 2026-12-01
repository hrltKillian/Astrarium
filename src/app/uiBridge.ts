import type { FixedLoop } from '@/core/fixedLoop';
import { loopView } from '@/ui/store';

/** Publishes the loop state to the UI signals (the UI never reads game objects directly). */
export function publishLoopState(loop: FixedLoop): void {
  loopView.paused.value = loop.paused;
  loopView.speed.value = loop.speed;
}
