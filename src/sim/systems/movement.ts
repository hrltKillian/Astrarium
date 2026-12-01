import { TICK_RATE } from '@/core/fixedLoop';
import { pointAlong } from '@/core/polyline';
import { distance } from '@/core/vec2';
import type { EnemyArchetype } from '../definitions';
import { speedFactor } from '../statuses';
import type { Enemy, World } from '../world';

/** Enemy movement by archetype (GDD §4.8): one behaviour per archetype, shared by every enemy. */
interface ArchetypeMotion {
  move(world: World, enemy: Enemy, speed: number): void;
  /** Distance left to the Star Core, used to target the enemy closest to it. */
  remaining(world: World, enemy: Enemy): number;
}

function coreOf(world: World, enemy: Enemy) {
  return world.path.at(-1) ?? enemy.position;
}

/** Walkers follow the path. */
const walker: ArchetypeMotion = {
  move(world, enemy, speed) {
    enemy.travelled += speed / TICK_RATE;
    if (enemy.travelled >= world.pathLength) {
      enemy.reachedCore = true;
      return;
    }
    const { point, direction } = pointAlong(world.path, enemy.travelled);
    enemy.position = point;
    enemy.velocity = { x: direction.x * speed, y: direction.y * speed };
  },
  remaining: (world, enemy) => world.pathLength - enemy.travelled,
};

/** Flyers ignore the path and head straight for the Star Core. */
const flyer: ArchetypeMotion = {
  move(world, enemy, speed) {
    const core = coreOf(world, enemy);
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
  remaining: (world, enemy) => distance(enemy.position, coreOf(world, enemy)),
};

const MOTIONS: Readonly<Record<EnemyArchetype, ArchetypeMotion>> = { walker, flyer };

export function distanceToCore(world: World, enemy: Enemy): number {
  return MOTIONS[enemy.def.archetype].remaining(world, enemy);
}

export function moveEnemies(world: World): void {
  for (const enemy of world.enemies) {
    if (!enemy.alive) continue;
    enemy.previous = enemy.position;
    MOTIONS[enemy.def.archetype].move(world, enemy, enemy.def.speed * speedFactor(enemy));
  }
}
