import { strikeChain } from '../archetypes/towers/chain';
import { pulse } from '../archetypes/towers/pulse';
import { shoot } from '../archetypes/towers/shooter';
import { attackWhenReady } from '../cooldown';
import type { TowerArchetype } from '../definitions';
import type { Tower, World } from '../world';

/**
 * Each archetype's attack, shared by every tower of that archetype; returns true when it fired.
 * Supports have none: they only lend modifiers (towerStats).
 */
const ATTACKS: Readonly<Partial<Record<TowerArchetype, (world: World, tower: Tower) => boolean>>> =
  {
    shooter: shoot,
    chain: strikeChain,
    pulse,
  };

export function updateTowers(world: World): void {
  for (const tower of world.towers) {
    const attack = ATTACKS[tower.def.archetype];
    if (!attack || !('cooldown' in tower.def)) continue;
    const seconds = tower.def.cooldown / tower.stats.attackSpeed;
    attackWhenReady(tower, seconds, () => attack(world, tower));
  }
}
