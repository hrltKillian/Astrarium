import type { Enemy, World } from './world';

export function gainMana(world: World, amount: number): void {
  world.mana = Math.min(world.setup.rules.mana.max, world.mana + amount);
}

/** Removes hit points; a kill pays the enemy's reward in Glimmer and a little mana (GDD §4.2). */
export function harm(world: World, enemy: Enemy, amount: number): void {
  if (!enemy.alive) return;
  enemy.hp -= amount;
  if (enemy.hp > 0) return;
  enemy.alive = false;
  world.glimmer += enemy.def.reward;
  gainMana(world, world.setup.rules.mana.perKill);
  world.fx.push({ type: 'death', enemyId: enemy.id, at: enemy.position });
}
