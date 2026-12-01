import { releaseBurst } from '../burst';
import type { World } from '../world';

/**
 * The Rite of the boss combat (GDD §5.2): once, it strikes every enemy on the map, pays its
 * Glimmer and mana, and may make every spell ready again.
 */
export function invokeRite(world: World): void {
  const rite = world.setup.rite;
  if (!rite || !world.riteReady) {
    world.fx.push({ type: 'commandRejected', reason: 'combat.reject.riteSpent' });
    return;
  }
  world.riteReady = false;
  releaseBurst(world, rite, world.enemies);
  world.fx.push({ type: 'rite', rite: rite.id });
}
