import { runActionsAround, scaleDamage } from '../../actions';
import type { Tower, World } from '../../world';

/** Pulse archetype (GDD §4.4): a ring around the tower that affects every enemy in range. */
export function pulse(world: World, tower: Tower): boolean {
  const { def, stats } = tower;
  if (def.archetype !== 'pulse') return false;
  const area = { center: tower.position, radius: stats.range };
  if (runActionsAround(world, area, scaleDamage(def.onHit, stats.damage)) === 0) return false;
  world.fx.push({ type: 'pulse', towerId: tower.id, radius: stats.range });
  return true;
}
