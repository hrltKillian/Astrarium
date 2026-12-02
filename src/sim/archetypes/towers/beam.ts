import { TICK_RATE } from '@/core/fixedLoop';
import { distance } from '@/core/vec2';
import { runActions, scaleDamage } from '../../actions';
import { firstInRange } from '../../queries';
import type { Enemy, Tower, World } from '../../world';

/**
 * Beam archetype (GDD §4.4): a ray kept on one enemy, whose damage grows the longer it stays
 * there, up to a ceiling; changing target starts again from the bottom.
 */
function kept(world: World, tower: Tower): Enemy | undefined {
  const focus = tower.focus;
  if (!focus) return undefined;
  return world.enemies.find(
    (enemy) =>
      enemy.id === focus.targetId &&
      enemy.alive &&
      !enemy.hidden &&
      distance(enemy.position, tower.position) <= tower.stats.range + enemy.def.radius,
  );
}

/** Damage multiplier of a beam, from the moment it settled on its target. */
export function beamRamp(tower: Tower, tick: number): number {
  const { def, focus } = tower;
  if (def.archetype !== 'beam' || !focus) return 1;
  const seconds = (tick - focus.since) / TICK_RATE;
  return Math.min(def.beam.maxRamp, 1 + def.beam.rampPerSecond * seconds);
}

export function beam(world: World, tower: Tower): boolean {
  if (tower.def.archetype !== 'beam') return false;
  const target = kept(world, tower) ?? firstInRange(world, tower.position, tower.stats.range);
  if (!target) {
    tower.focus = null;
    return false;
  }
  if (tower.focus?.targetId !== target.id) tower.focus = { targetId: target.id, since: world.tick };
  runActions(world, target, scaleDamage(tower.strike, beamRamp(tower, world.tick)));
  return true;
}
