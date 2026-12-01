import { runActionsAround } from '../../actions';
import type { Tower, World } from '../../world';

/** Pulse archetype (GDD §4.4): a ring around the tower that affects every enemy in range. */
export function pulse(world: World, tower: Tower): boolean {
  const { def } = tower;
  if (def.archetype !== 'pulse') return false;
  const area = { center: tower.position, radius: def.range };
  if (runActionsAround(world, area, def.onHit) === 0) return false;
  world.fx.push({ type: 'pulse', towerId: tower.id, radius: def.range });
  return true;
}
