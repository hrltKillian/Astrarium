import { runActions } from './actions';
import type { Action } from './definitions';
import { gainMana } from './damage';
import type { Enemy, World } from './world';

/**
 * A sudden blessing (the sigil's Rite, the Knucklebones' doubles): strikes on some Hollow,
 * Glimmer and mana at once, and maybe every spell ready again. Data, released in one place.
 */
export interface Burst {
  readonly actions?: readonly Action[];
  readonly glimmer?: number;
  readonly mana?: number;
  /** Every spell ready again. */
  readonly refresh?: boolean;
  /** Star Core points mended, never above its maximum. */
  readonly heal?: number;
}

export function releaseBurst(world: World, burst: Burst, targets: readonly Enemy[]): void {
  for (const enemy of targets) {
    if (enemy.alive) runActions(world, enemy, burst.actions ?? []);
  }
  world.glimmer += burst.glimmer ?? 0;
  gainMana(world, burst.mana ?? 0);
  if (burst.refresh) world.spellCooldowns.clear();
  if (burst.heal) world.coreHp = Math.min(world.setup.rules.coreHp, world.coreHp + burst.heal);
}
