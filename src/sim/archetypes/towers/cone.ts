import { cosDegrees } from '@/core/trig';
import { distance, unitVector, type Point } from '@/core/vec2';
import { runActions } from '../../actions';
import { enemiesWithin, firstInRange } from '../../queries';
import type { Tower, World } from '../../world';

/** Cone archetype (GDD §4.4): a breath towards the first enemy, striking all inside its angle. */
interface Breath {
  origin: Point;
  axis: Point;
  /** Cosine of half the cone's angle. */
  cosine: number;
}

function inside(breath: Breath, point: Point): boolean {
  const { origin, axis } = breath;
  const gap = distance(origin, point);
  if (gap === 0) return true;
  return ((point.x - origin.x) * axis.x + (point.y - origin.y) * axis.y) / gap >= breath.cosine;
}

export function breathe(world: World, tower: Tower): boolean {
  const { def, stats, position } = tower;
  if (def.archetype !== 'cone') return false;
  const target = firstInRange(world, position, stats.range);
  if (!target) return false;
  const axis = unitVector(position, target.position);
  const breath = { origin: position, axis, cosine: cosDegrees(def.cone.angle / 2) };
  for (const enemy of enemiesWithin(world, position, stats.range)) {
    if (inside(breath, enemy.position)) runActions(world, enemy, tower.strike);
  }
  const { range } = stats;
  world.fx.push({ type: 'cone', towerId: tower.id, direction: axis, range, angle: def.cone.angle });
  return true;
}
