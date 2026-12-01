import { interceptPoint } from '@/core/intercept';
import type { Point } from '@/core/vec2';
import type { ProjectileDef } from '../../definitions';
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

export function shoot(world: World, tower: Tower): boolean {
  const { def } = tower;
  if (def.archetype !== 'shooter') return false;
  const target = firstInRange(world, tower.position, def.range);
  if (!target) return false;
  launchProjectile(world, {
    from: tower.position,
    to: aimPoint(tower.position, target, def.projectile),
    def: def.projectile,
    school: def.school,
    onHit: def.onHit,
    towerId: tower.id,
    targetId: target.id,
  });
  world.fx.push({ type: 'shot', towerId: tower.id });
  return true;
}
