import { pointAlong } from '@/core/polyline';
import type { EnemyDef } from './definitions';
import type { Enemy, World } from './world';

/** Adds an enemy on the path, `travelled` tiles after the breach (waves spawn them at 0). */
export function addEnemy(world: World, def: EnemyDef, travelled = 0): Enemy {
  const { point } = pointAlong(world.path, travelled);
  const enemy: Enemy = {
    id: world.nextId++,
    def,
    hp: def.hp,
    position: point,
    previous: point,
    velocity: { x: 0, y: 0 },
    travelled,
    statuses: [],
    reachedCore: false,
    alive: true,
  };
  world.enemies.push(enemy);
  return enemy;
}
