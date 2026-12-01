import { beam } from '../archetypes/towers/beam';
import { strikeChain } from '../archetypes/towers/chain';
import { breathe } from '../archetypes/towers/cone';
import { pulse } from '../archetypes/towers/pulse';
import { shoot } from '../archetypes/towers/shooter';
import { attackWhenReady } from '../cooldown';
import type { TowerArchetype } from '../definitions';
import { isBuildable } from '../terrain';
import type { Tower, World } from '../world';

/**
 * Each archetype's attack, shared by every tower of that archetype; returns true when it fired.
 * Supports have none: they only lend modifiers (towerStats).
 */
type TowerAttack = (world: World, tower: Tower) => boolean;

const ATTACKS: Readonly<Partial<Record<TowerArchetype, TowerAttack>>> = {
  shooter: shoot,
  artillery: shoot,
  chain: strikeChain,
  pulse,
  cone: breathe,
  beam,
};

export function updateTowers(world: World): void {
  for (const tower of world.towers) {
    if (tower.disabled > 0) {
      tower.disabled -= 1;
      continue;
    }
    if (!isBuildable(world, tower.tile)) continue;
    const attack = ATTACKS[tower.def.archetype];
    if (!attack || !('cooldown' in tower.def)) continue;
    const seconds = tower.def.cooldown / tower.stats.attackSpeed;
    attackWhenReady(tower, seconds, () => attack(world, tower));
  }
}
