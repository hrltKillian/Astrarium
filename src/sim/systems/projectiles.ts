import { TICK_RATE } from '@/core/fixedLoop';
import type { SchoolId } from '@/core/tokens';
import { rotateDegrees } from '@/core/trig';
import { distance, segmentContact, unitVector, type Point } from '@/core/vec2';
import { runActions, runActionsAround, scaleDamage } from '../actions';
import { nearestTo } from '../queries';
import type { Action, ProjectileDef } from '../definitions';
import type { Enemy, World } from '../world';
import { createZone } from './zones';

/**
 * Projectiles (GDD §4.9). Straight projectiles fly towards a point fixed at launch and vanish
 * once they have travelled past it by their Persistence; homing ones steer towards their target;
 * lobbed ones touch nothing in flight and land on the aimed point. Straight and homing ones hit
 * the first enemy their path crosses, tested along the whole step, and may pierce through it.
 * Hitting or landing may set off an explosion and leave a zone.
 */
export interface Projectile {
  readonly id: number;
  readonly def: ProjectileDef;
  readonly school?: SchoolId;
  readonly onHit: readonly Action[];
  /** The tower or avatar that fired it. */
  readonly sourceId: number;
  /** Followed by homing projectiles; a bounce picks a new one. */
  targetId: number;
  /** Tiles it may travel in all (the arc of a lobbed projectile is drawn over it). */
  readonly reach: number;
  position: Point;
  previous: Point;
  direction: Point;
  /** Tiles left before the projectile burns out. */
  remaining: number;
  /** Enemies already struck: a piercing projectile never strikes one twice. */
  struck: number[];
  bounces: number;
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
  /** Enemies it must not strike (the one a shard burst from). */
  readonly struck?: readonly number[];
}

/** Angles of a fan of projectiles, centred on the aim (a single one goes straight). */
export function fanAngles(volley?: { count: number; spread: number }): number[] {
  if (!volley || volley.count <= 1) return [0];
  const step = volley.spread / (volley.count - 1);
  return Array.from({ length: volley.count }, (_, index) => -volley.spread / 2 + index * step);
}

/** A point turned around an origin by an angle in degrees. */
export function turnAround(origin: Point, point: Point, degrees: number): Point {
  const turned = rotateDegrees({ x: point.x - origin.x, y: point.y - origin.y }, degrees);
  return { x: origin.x + turned.x, y: origin.y + turned.y };
}

export function launchProjectile(world: World, launch: Launch): void {
  const length = distance(launch.from, launch.to);
  const flight = launch.def.motion === 'homing' ? length * HOMING_REACH : length;
  const reach = flight + launch.def.persistence;
  world.projectiles.push({
    ...launch,
    id: world.nextId++,
    reach,
    position: launch.from,
    previous: launch.from,
    direction: unitVector(launch.from, launch.to),
    remaining: reach,
    struck: [...(launch.struck ?? [])],
    bounces: 0,
    alive: true,
  });
}

function steer(world: World, projectile: Projectile): void {
  if (projectile.def.motion !== 'homing') return;
  const target = world.enemies.find((enemy) => enemy.id === projectile.targetId && enemy.alive);
  if (target) projectile.direction = unitVector(projectile.position, target.position);
}

/** First living enemy, not struck yet, crossed by the projectile during its last step. */
function firstContact(world: World, projectile: Projectile): Enemy | undefined {
  const segment = { start: projectile.previous, end: projectile.position };
  let first: Enemy | undefined;
  let earliest = Infinity;
  for (const enemy of world.enemies) {
    if (!enemy.alive || projectile.struck.includes(enemy.id)) continue;
    const t = segmentContact(segment, enemy.position, projectile.def.radius + enemy.def.radius);
    if (t !== undefined && t < earliest) {
      first = enemy;
      earliest = t;
    }
  }
  return first;
}

/** Where it hits or lands: an explosion strikes all around, otherwise only the enemy hit. */
function burst(world: World, projectile: Projectile, enemy?: Enemy): void {
  const { def, position: at, school } = projectile;
  if (def.explosion !== undefined) {
    runActionsAround(world, { center: at, radius: def.explosion }, projectile.onHit);
    world.fx.push({ type: 'explosion', at, radius: def.explosion, school });
  } else if (enemy) {
    runActions(world, enemy, projectile.onHit);
    world.fx.push({ type: 'hit', at, school, sourceId: projectile.sourceId });
  }
  if (def.zone) createZone(world, { def: def.zone, at, school });
}

function move(projectile: Projectile): void {
  const step = Math.min(projectile.remaining, projectile.def.speed / TICK_RATE);
  const { position, direction } = projectile;
  projectile.previous = position;
  projectile.position = { x: position.x + direction.x * step, y: position.y + direction.y * step };
  projectile.remaining -= step;
}

/** On its first hit, a splitting projectile bursts into shards that fly on in a fan. */
function splitInto(world: World, projectile: Projectile, hit: Enemy): void {
  const { def } = projectile;
  if (!def.split || projectile.struck.length !== 1) return;
  // Shards fly straight and plain: they never split, bounce or fan out again.
  const shard: ProjectileDef = {
    ...def,
    motion: 'straight',
    persistence: 0,
    pierce: 0,
    split: undefined,
    volley: undefined,
    bounce: undefined,
  };
  const ahead = {
    x: projectile.position.x + projectile.direction.x * def.split.reach,
    y: projectile.position.y + projectile.direction.y * def.split.reach,
  };
  for (const angle of fanAngles(def.split)) {
    launchProjectile(world, {
      from: projectile.position,
      to: turnAround(projectile.position, ahead, angle),
      def: shard,
      school: projectile.school,
      onHit: scaleDamage(projectile.onHit, def.split.share),
      sourceId: projectile.sourceId,
      targetId: projectile.targetId,
      struck: [hit.id],
    });
  }
}

/** After a hit, a bouncing projectile leaps on to the nearest enemy it has not struck yet. */
function bounceOn(world: World, projectile: Projectile): boolean {
  const bounce = projectile.def.bounce;
  if (!bounce || projectile.bounces >= bounce.count) return false;
  const exclude = new Set(world.enemies.filter((enemy) => projectile.struck.includes(enemy.id)));
  const next = nearestTo(world, { center: projectile.position, range: bounce.range, exclude });
  if (!next) return false;
  projectile.bounces += 1;
  projectile.targetId = next.id;
  projectile.direction = unitVector(projectile.position, next.position);
  projectile.remaining = distance(projectile.position, next.position) + next.def.radius;
  return true;
}

/** Straight and homing projectiles: the first enemy crossed, then on through if piercing. */
function collide(world: World, projectile: Projectile): void {
  const hit = firstContact(world, projectile);
  if (hit) {
    projectile.struck.push(hit.id);
    burst(world, projectile, hit);
    splitInto(world, projectile, hit);
    const spent = projectile.struck.length > (projectile.def.pierce ?? 0);
    if (spent && !bounceOn(world, projectile)) projectile.alive = false;
  } else if (projectile.remaining <= 0) {
    world.fx.push({ type: 'fizzle', at: projectile.position, school: projectile.school });
    projectile.alive = false;
  }
}

function advance(world: World, projectile: Projectile): void {
  steer(world, projectile);
  move(projectile);
  if (projectile.def.motion !== 'lob') {
    collide(world, projectile);
    return;
  }
  if (projectile.remaining > 0) return;
  burst(world, projectile);
  projectile.alive = false;
}

export function updateProjectiles(world: World): void {
  for (const projectile of world.projectiles) {
    if (projectile.alive) advance(world, projectile);
  }
}
