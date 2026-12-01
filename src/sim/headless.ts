import { TICK_RATE } from '@/core/fixedLoop';
import type { Command } from './commands';
import type { CombatSetup } from './definitions';
import { createWorld, queueCommand, stepWorld, type World } from './world';

/**
 * A combat played without rendering (GDD §14.12): from a setup and the commands of a script,
 * each given at the tick it was issued. Used by the balancing runner and the determinism test.
 */
export interface ScriptedCommand {
  readonly tick: number;
  readonly command: Command;
}

/** Safety net: a combat that never ends stops after an hour of game time. */
export const MAX_TICKS = 3600 * TICK_RATE;

export function playScript(
  setup: CombatSetup,
  script: readonly ScriptedCommand[],
  observe?: (world: World) => void,
): World {
  const world = createWorld(setup);
  const pending = [...script].sort((a, b) => a.tick - b.tick);
  let next = 0;
  while (world.outcome === 'playing' && world.tick < MAX_TICKS) {
    for (let due = pending[next]; due && due.tick <= world.tick; due = pending[++next]) {
      queueCommand(world, due.command);
    }
    stepWorld(world);
    observe?.(world);
  }
  return world;
}
