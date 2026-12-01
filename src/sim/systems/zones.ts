import { secondsToTicks } from '@/core/fixedLoop';
import type { SchoolId } from '@/core/tokens';
import type { Point } from '@/core/vec2';
import { runActionsAround } from '../actions';
import type { ZoneDef } from '../definitions';
import type { World } from '../world';

/**
 * Lasting zones on the ground (GDD §4.4: createZone), such as pools of fire: they strike the
 * enemies inside at their own rhythm until they run out.
 */
export interface Zone {
  readonly id: number;
  readonly def: ZoneDef;
  readonly at: Point;
  readonly school?: SchoolId;
  ticksLeft: number;
  /** Ticks before the next strike. */
  cooldown: number;
}

export function createZone(
  world: World,
  zone: { def: ZoneDef; at: Point; school?: SchoolId },
): void {
  world.zones.push({
    ...zone,
    id: world.nextId++,
    ticksLeft: secondsToTicks(zone.def.duration),
    cooldown: secondsToTicks(zone.def.delay ?? 0),
  });
}

export function updateZones(world: World): void {
  for (const zone of world.zones) {
    zone.ticksLeft -= 1;
    zone.cooldown -= 1;
    if (zone.cooldown > 0) continue;
    runActionsAround(world, { center: zone.at, radius: zone.def.radius }, zone.def.actions);
    zone.cooldown = secondsToTicks(zone.def.every);
  }
}
