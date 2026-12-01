import type { Enemy, World } from './world';

/** Removes hit points; a kill pays the enemy's reward in Glimmer (GDD §4.2). */
export function harm(world: World, enemy: Enemy, amount: number): void {
  if (!enemy.alive) return;
  enemy.hp -= amount;
  if (enemy.hp > 0) return;
  enemy.alive = false;
  world.glimmer += enemy.def.reward;
  world.fx.push({ type: 'death', enemyId: enemy.id, at: enemy.position });
}
