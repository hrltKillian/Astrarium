import { secondsToTicks } from '@/core/fixedLoop';
import { strikeChain } from '../archetypes/towers/chain';
import { pulse } from '../archetypes/towers/pulse';
import { shoot } from '../archetypes/towers/shooter';
import type { TowerArchetype } from '../definitions';
import type { Tower, World } from '../world';

/** Each archetype's attack, shared by every tower of that archetype; returns true when it fired. */
const ATTACKS: Readonly<Record<TowerArchetype, (world: World, tower: Tower) => boolean>> = {
  shooter: shoot,
  chain: strikeChain,
  pulse,
};

export function updateTowers(world: World): void {
  for (const tower of world.towers) {
    if (tower.cooldown > 0) {
      tower.cooldown -= 1;
      continue;
    }
    if (ATTACKS[tower.def.archetype](world, tower))
      tower.cooldown = secondsToTicks(tower.def.cooldown);
  }
}
