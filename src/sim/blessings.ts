import { secondsToTicks } from '@/core/fixedLoop';
import { distance, type Point } from '@/core/vec2';
import type { TowerStat } from './definitions';
import { tileCenter, type Tile } from './grid';
import { layoutChanged } from './layout';
import type { Modifier } from './stats';
import type { World } from './world';

/**
 * Blessings (GDD §4.6): modifiers a spell lends for a while to the towers within a circle.
 * Tower stats are refreshed when one begins and when one ends, never in between.
 */
export interface Blessing {
  readonly center: Point;
  readonly radius: number;
  readonly modifiers: readonly Modifier<TowerStat>[];
  ticksLeft: number;
}

export function bless(
  world: World,
  blessing: {
    center: Point;
    radius: number;
    duration: number;
    modifiers: readonly Modifier<TowerStat>[];
  },
): void {
  const { center, radius, modifiers } = blessing;
  world.blessings.push({ center, radius, modifiers, ticksLeft: secondsToTicks(blessing.duration) });
  layoutChanged(world);
}

export function updateBlessings(world: World): void {
  if (world.blessings.length === 0) return;
  for (const blessing of world.blessings) blessing.ticksLeft -= 1;
  const lasting = world.blessings.filter((blessing) => blessing.ticksLeft > 0);
  if (lasting.length === world.blessings.length) return;
  world.blessings = lasting;
  layoutChanged(world);
}

export function blessingModifiers(world: World, tile: Tile | undefined): Modifier<TowerStat>[] {
  if (!tile || world.blessings.length === 0) return [];
  const at = tileCenter(tile);
  return world.blessings
    .filter((blessing) => distance(blessing.center, at) <= blessing.radius)
    .flatMap((blessing) => blessing.modifiers);
}
