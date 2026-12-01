import { pickFrom } from '@/core/rng';
import { releaseBurst } from '../burst';
import type { World } from '../world';

/**
 * Vials (GDD §8): carried into the combat, each used once from its slot, releasing its burst
 * on every Hollow. A slain Carrier leaves one while a slot is free (GDD §4.8).
 */
export function useVial(world: World, slot: number): void {
  const id = world.vials[slot];
  const vial = world.setup.vials?.pool.find((candidate) => candidate.id === id);
  if (!vial) {
    world.fx.push({ type: 'commandRejected', reason: 'combat.reject.noVial' });
    return;
  }
  world.vials.splice(slot, 1);
  releaseBurst(world, vial.burst, world.enemies);
  world.fx.push({ type: 'vial', vial: vial.id });
}

/** A vial drawn for a free slot; false when the slots are full or there is none to draw. */
export function findVial(world: World): boolean {
  const rules = world.setup.vials;
  if (!rules || rules.pool.length === 0 || world.vials.length >= rules.slots) return false;
  world.vials.push(pickFrom(world.rng, rules.pool).id);
  return true;
}
