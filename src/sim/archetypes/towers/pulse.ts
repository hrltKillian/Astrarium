import { runActions } from '../../actions';
import { enemiesWithin } from '../../queries';
import type { Tower, World } from '../../world';

/** Pulse archetype (GDD §4.4): a ring around the tower that affects every enemy in range. */
export function pulse(world: World, tower: Tower): boolean {
  const { def } = tower;
  if (def.archetype !== 'pulse') return false;
  const targets = enemiesWithin(world, tower.position, def.range);
  if (targets.length === 0) return false;
  for (const enemy of targets) runActions(world, enemy, def.onHit);
  world.fx.push({ type: 'pulse', towerId: tower.id, radius: def.range });
  return true;
}
