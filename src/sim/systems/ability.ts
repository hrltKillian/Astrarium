import { secondsToTicks } from '@/core/fixedLoop';
import { distance, lerp, type Point } from '@/core/vec2';
import type { World } from '../world';
import { createZone } from './zones';

/**
 * The avatar's ability (GDD §4.7), used with its key and aimed at a point, then cooling down.
 * A line runs from the avatar towards the point, as long as the ability allows, and lays its
 * zones one tile apart.
 */
export function abilityRefusal(world: World): string | undefined {
  if (!world.avatar.def.ability) return 'combat.reject.noAbility';
  return world.abilityCooldown > 0 ? 'combat.reject.abilityCooling' : undefined;
}

/** Where the line ends, towards the aimed point, no further than the ability reaches. */
export function lineEnd(world: World, at: Point): Point {
  const from = world.avatar.position;
  const length = world.avatar.def.ability?.length ?? 0;
  const gap = distance(from, at);
  return gap <= length ? at : lerp(from, at, length / gap);
}

export function useAbility(world: World, at: Point): void {
  const ability = world.avatar.def.ability;
  const reason = abilityRefusal(world);
  if (reason !== undefined || !ability) {
    world.fx.push({ type: 'commandRejected', reason: reason ?? 'combat.reject.noAbility' });
    return;
  }
  const from = world.avatar.position;
  const to = lineEnd(world, at);
  const steps = Math.max(1, Math.floor(distance(from, to)));
  for (let step = 0; step <= steps; step++) {
    createZone(world, { def: ability.zone, at: lerp(from, to, step / steps) });
  }
  world.abilityCooldown = secondsToTicks(ability.cooldown);
  world.fx.push({ type: 'ability', ability: ability.id, from, to });
}

export function updateAbility(world: World): void {
  if (world.abilityCooldown > 0) world.abilityCooldown -= 1;
}
