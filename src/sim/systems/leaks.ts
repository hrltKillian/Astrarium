import { emit } from '../triggers';
import type { World } from '../world';

/** Enemies that reach the Star Core damage it and vanish; the run is lost at 0 (GDD §4.2). */
export function resolveLeaks(world: World): void {
  for (const enemy of world.enemies) {
    if (!enemy.alive || !enemy.reachedCore) continue;
    enemy.alive = false;
    world.coreHp = Math.max(0, world.coreHp - enemy.def.leakDamage);
    world.fx.push({ type: 'leak', enemyId: enemy.id, at: enemy.position });
    emit(world, { type: 'enemyLeaked', enemy });
  }
  if (world.coreHp === 0) world.outcome = 'defeat';
}
