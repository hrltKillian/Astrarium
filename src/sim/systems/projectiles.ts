import { TICK_RATE } from '@/core/fixedLoop';
import type { SchoolId } from '@/core/tokens';
import { distance, segmentContact, type Point } from '@/core/vec2';
import { runActions } from '../actions';
import type { Action, ProjectileDef } from '../definitions';
import type { Enemy, World } from '../world';

/**
 * Projectiles (GDD §4.9). Straight projectiles fly towards a point fixed at launch and vanish
 * once they have travelled past it by their Persistence; homing ones steer towards their target.
 * Both hit the first enemy their path crosses, tested along the whole step.
 */
export interface Projectile {
  readonly id: number;
  readonly def: ProjectileDef;
  readonly school?: SchoolId;
  readonly onHit: readonly Action[];
  /** The tower or avatar that fired it. */
  readonly sourceId: number;
  readonly targetId: number;
  position: Point;
  previous: Point;
  direction: Point;
  /** Tiles left before the projectile burns out. */
  remaining: number;
  alive: boolean;
}

/** Homing projectiles may travel this many times their initial distance while chasing. */
const HOMING_REACH = 2;

export interface Launch {
  readonly from: Point;
  readonly to: Point;
  readonly def: ProjectileDef;
  readonly school?: SchoolId;
  readonly onHit: readonly Action[];
  readonly sourceId: number;
  readonly targetId: number;
}

function unit(from: Point, to: Point): Point {
  const length = distance(from, to);
  return length === 0
    ? { x: 0, y: 0 }
    : { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
}

export function launchProjectile(world: World, launch: Launch): void {
  const length = distance(launch.from, launch.to);
  const reach = launch.def.motion === 'homing' ? length * HOMING_REACH : length;
  world.projectiles.push({
    ...launch,
    id: world.nextId++,
    position: launch.from,
    previous: launch.from,
    direction: unit(launch.from, launch.to),
    remaining: reach + launch.def.persistence,
    alive: true,
  });
}

function steer(world: World, projectile: Projectile): void {
  if (projectile.def.motion !== 'homing') return;
  const target = world.enemies.find((enemy) => enemy.id === projectile.targetId && enemy.alive);
  if (target) projectile.direction = unit(projectile.position, target.position);
}

/** First living enemy crossed by the projectile during its last step. */
function firstContact(world: World, projectile: Projectile): Enemy | undefined {
  const segment = { start: projectile.previous, end: projectile.position };
  let first: Enemy | undefined;
  let earliest = Infinity;
  for (const enemy of world.enemies) {
    if (!enemy.alive) continue;
    const t = segmentContact(segment, enemy.position, projectile.def.radius + enemy.def.radius);
    if (t !== undefined && t < earliest) {
      first = enemy;
      earliest = t;
    }
  }
  return first;
}

function advance(world: World, projectile: Projectile): void {
  steer(world, projectile);
  const step = Math.min(projectile.remaining, projectile.def.speed / TICK_RATE);
  const { position, direction } = projectile;
  projectile.previous = position;
  projectile.position = { x: position.x + direction.x * step, y: position.y + direction.y * step };
  projectile.remaining -= step;
  const hit = firstContact(world, projectile);
  if (hit) {
    runActions(world, hit, projectile.onHit);
    world.fx.push({ type: 'hit', at: projectile.position, school: projectile.school });
  } else if (projectile.remaining > 0) {
    return;
  } else {
    world.fx.push({ type: 'fizzle', at: projectile.position, school: projectile.school });
  }
  projectile.alive = false;
}

export function updateProjectiles(world: World): void {
  for (const projectile of world.projectiles) {
    if (projectile.alive) advance(world, projectile);
  }
}
