import { distance, type Point } from '@/core/vec2';
import { distanceToCore } from './systems/movement';
import type { Enemy, World } from './world';

/** Living enemies whose body is within `range` of a point (GDD §4.4: ranges start at the tile centre). */
export function enemiesWithin(world: World, center: Point, range: number): Enemy[] {
  return world.enemies.filter(
    (enemy) => enemy.alive && distance(center, enemy.position) <= range + enemy.def.radius,
  );
}

/** Enemies within range that can be aimed at: hidden ones are not (GDD §4.8: Veiled). */
function targetsWithin(world: World, center: Point, range: number): Enemy[] {
  return enemiesWithin(world, center, range).filter((enemy) => !enemy.hidden);
}

/** Default targeting: the enemy in range that is closest to the Star Core ("First"). */
export function firstInRange(world: World, center: Point, range: number): Enemy | undefined {
  let best: Enemy | undefined;
  let bestRemaining = Infinity;
  for (const enemy of targetsWithin(world, center, range)) {
    const remaining = distanceToCore(world, enemy);
    if (remaining < bestRemaining) {
      best = enemy;
      bestRemaining = remaining;
    }
  }
  return best;
}

/** Closest enemy to a point within `range`, ignoring the excluded ones. */
export function nearestTo(
  world: World,
  query: { center: Point; range: number; exclude: ReadonlySet<Enemy> },
): Enemy | undefined {
  let best: Enemy | undefined;
  let bestDistance = Infinity;
  for (const enemy of targetsWithin(world, query.center, query.range)) {
    const gap = distance(query.center, enemy.position);
    if (!query.exclude.has(enemy) && gap < bestDistance) {
      best = enemy;
      bestDistance = gap;
    }
  }
  return best;
}
