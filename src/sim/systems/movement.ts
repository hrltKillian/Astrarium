import { TICK_RATE } from '@/core/fixedLoop';
import { pointAlong } from '@/core/polyline';
import { distance } from '@/core/vec2';
import type { EnemyArchetype } from '../definitions';
import type { Enemy, World } from '../world';

/** Enemy movement by archetype (GDD §4.8): one mover per archetype, shared by every enemy. */
type Mover = (world: World, enemy: Enemy) => void;

/** Walkers follow the path. */
function walk(world: World, enemy: Enemy): void {
  const speed = enemy.def.speed;
  enemy.travelled += speed / TICK_RATE;
  if (enemy.travelled >= world.pathLength) {
    enemy.reachedCore = true;
    return;
  }
  const { point, direction } = pointAlong(world.path, enemy.travelled);
  enemy.position = point;
  enemy.velocity = { x: direction.x * speed, y: direction.y * speed };
}

/** Flyers ignore the path and head straight for the Star Core. */
function fly(world: World, enemy: Enemy): void {
  const core = world.path.at(-1) ?? enemy.position;
  const speed = enemy.def.speed;
  const step = speed / TICK_RATE;
  const remaining = distance(enemy.position, core);
  if (remaining <= step) {
    enemy.reachedCore = true;
    return;
  }
  const direction = {
    x: (core.x - enemy.position.x) / remaining,
    y: (core.y - enemy.position.y) / remaining,
  };
  enemy.position = {
    x: enemy.position.x + direction.x * step,
    y: enemy.position.y + direction.y * step,
  };
  enemy.velocity = { x: direction.x * speed, y: direction.y * speed };
}

const MOVERS: Readonly<Record<EnemyArchetype, Mover>> = { walker: walk, flyer: fly };

export function moveEnemies(world: World): void {
  for (const enemy of world.enemies) {
    if (!enemy.alive) continue;
    enemy.previous = enemy.position;
    MOVERS[enemy.def.archetype](world, enemy);
  }
}
