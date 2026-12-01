import { nextFloat } from '@/core/rng';
import { interceptPoint } from '@/core/intercept';
import type { Point } from '@/core/vec2';
import type { SchoolId } from '@/core/tokens';
import type { Action, ProjectileDef } from '../../definitions';
import { firstInRange } from '../../queries';
import { fanAngles, launchProjectile, turnAround } from '../../systems/projectiles';
import type { Enemy, Tower, World } from '../../world';

/** Shooter archetype (GDD §4.4): fires one projectile at the first enemy in range. */
function aimPoint(from: Point, target: Enemy, projectile: ProjectileDef): Point {
  if (projectile.aim === 'current') return target.position;
  return interceptPoint({
    shooter: from,
    target: target.position,
    velocity: target.velocity,
    speed: projectile.speed,
  });
}

/** Anything that shoots projectiles: a shooter tower or the avatar (GDD §4.7). */
export interface Gunner {
  readonly id: number;
  readonly position: Point;
  /** Tiles, after modifiers. */
  readonly range: number;
  readonly onHit: readonly Action[];
  readonly projectile: ProjectileDef;
  /** Schoolless magic (the avatar) shines with starlight. */
  readonly school?: SchoolId;
  /** Degrees added to every shot of the volley (an echo flies a little aside). */
  readonly turn?: number;
}

/** Fires at the first enemy in range; returns false when there is none. */
export function fireAt(world: World, gunner: Gunner): boolean {
  const { position, projectile } = gunner;
  const target = firstInRange(world, position, gunner.range);
  if (!target) return false;
  const aim = aimPoint(position, target, projectile);
  for (const angle of fanAngles(projectile.volley)) {
    launchProjectile(world, {
      from: position,
      to: turnAround(position, aim, angle + (gunner.turn ?? 0)),
      def: projectile,
      school: gunner.school,
      onHit: gunner.onHit,
      sourceId: gunner.id,
      targetId: target.id,
    });
  }
  world.fx.push({ type: 'shot', sourceId: gunner.id });
  return true;
}

const ECHO_TURN = 9;

/**
 * Shooters and artillery fire the same way; a lobbed projectile makes the artillery. A tower
 * with an echo (lent by a Boreal Mirror) may fire the same shot again, a little aside.
 */
export function shoot(world: World, tower: Tower): boolean {
  const { def, stats } = tower;
  if (def.archetype !== 'shooter' && def.archetype !== 'artillery') return false;
  const gunner = {
    id: tower.id,
    position: tower.position,
    range: stats.range,
    onHit: tower.strike,
    projectile: def.projectile,
    school: def.school,
  };
  const fired = fireAt(world, gunner);
  if (fired && stats.echo > 0 && nextFloat(world.rng) < stats.echo) {
    fireAt(world, { ...gunner, turn: ECHO_TURN });
  }
  return fired;
}
