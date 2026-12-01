import { interceptPoint } from '@/core/intercept';
import type { Point } from '@/core/vec2';
import type { ProjectileDef, Weapon } from '../../definitions';
import { firstInRange } from '../../queries';
import { launchProjectile } from '../../systems/projectiles';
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
  readonly weapon: Weapon & { readonly projectile: ProjectileDef };
}

/** Fires at the first enemy in range; returns false when there is none. */
export function fireAt(world: World, gunner: Gunner): boolean {
  const { weapon, position } = gunner;
  const target = firstInRange(world, position, weapon.range);
  if (!target) return false;
  launchProjectile(world, {
    from: position,
    to: aimPoint(position, target, weapon.projectile),
    def: weapon.projectile,
    school: weapon.school,
    onHit: weapon.onHit,
    sourceId: gunner.id,
    targetId: target.id,
  });
  world.fx.push({ type: 'shot', sourceId: gunner.id });
  return true;
}

export function shoot(world: World, tower: Tower): boolean {
  if (tower.def.archetype !== 'shooter') return false;
  return fireAt(world, { id: tower.id, position: tower.position, weapon: tower.def });
}
