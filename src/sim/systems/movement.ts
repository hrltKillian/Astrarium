import { TICK_RATE } from '@/core/fixedLoop';
import { pointAlong } from '@/core/polyline';
import { distance } from '@/core/vec2';
import type { EnemyArchetype } from '../definitions';
import { enemyStat } from '../enemyStats';
import { corePosition, routeAt } from '../terrain';
import type { Enemy, World } from '../world';

/** Enemy movement by archetype (GDD §4.8): one behaviour per archetype, shared by every enemy. */
interface ArchetypeMotion {
  move(world: World, enemy: Enemy, speed: number): void;
  /** Distance left to the Star Core, used to target the enemy closest to it. */
  remaining(world: World, enemy: Enemy): number;
}

/** Walkers follow the path, a swarm member keeping its sideways offset from it. */
const walker: ArchetypeMotion = {
  move(world, enemy, speed) {
    const route = routeAt(world, enemy.route);
    enemy.travelled += speed / TICK_RATE;
    if (enemy.travelled >= route.length) {
      enemy.reachedCore = true;
      return;
    }
    const { point, direction } = pointAlong(route.points, enemy.travelled);
    const side = enemy.lateral;
    enemy.position = { x: point.x - direction.y * side, y: point.y + direction.x * side };
    enemy.velocity = { x: direction.x * speed, y: direction.y * speed };
  },
  remaining: (world, enemy) => routeAt(world, enemy.route).length - enemy.travelled,
};

/** Flyers ignore the path and head straight for the Star Core. */
const flyer: ArchetypeMotion = {
  move(world, enemy, speed) {
    const core = corePosition(world);
    const step = speed / TICK_RATE;
    const left = distance(enemy.position, core);
    if (left <= step) {
      enemy.reachedCore = true;
      return;
    }
    const direction = {
      x: (core.x - enemy.position.x) / left,
      y: (core.y - enemy.position.y) / left,
    };
    enemy.position = {
      x: enemy.position.x + direction.x * step,
      y: enemy.position.y + direction.y * step,
    };
    enemy.velocity = { x: direction.x * speed, y: direction.y * speed };
  },
  remaining: (world, enemy) => distance(enemy.position, corePosition(world)),
};

/** Swarms and bosses walk the path too; what sets them apart is how they come and their phases. */
const MOTIONS: Readonly<Record<EnemyArchetype, ArchetypeMotion>> = {
  walker,
  flyer,
  swarm: walker,
  boss: walker,
};

export function distanceToCore(world: World, enemy: Enemy): number {
  return MOTIONS[enemy.def.archetype].remaining(world, enemy);
}

export function moveEnemies(world: World): void {
  for (const enemy of world.enemies) {
    if (!enemy.alive) continue;
    enemy.previous = enemy.position;
    MOTIONS[enemy.def.archetype].move(world, enemy, enemyStat(world, enemy, 'speed'));
  }
}
