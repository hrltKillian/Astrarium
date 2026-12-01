import { secondsToTicks, TICK_RATE } from '@/core/fixedLoop';
import { dealDamage } from './damage';
import type { StatusDef } from './definitions';
import type { Enemy, World } from './world';

/**
 * Statuses on enemies (GDD §4.5, §14.6), driven by their data: stacks up to a maximum, a
 * duration restarted by each application, modifiers and damage per stack, and a status that
 * may turn into another once full.
 */
export interface StatusInstance {
  readonly def: StatusDef;
  stacks: number;
  /** Ticks left. */
  remaining: number;
}

export function removeStatus(enemy: Enemy, id: string): void {
  enemy.statuses = enemy.statuses.filter((status) => status.def.id !== id);
}

/** Applies stacks of a status; returns the id of the status the enemy ends up with. */
export function addStatus(
  world: World,
  enemy: Enemy,
  applied: { status: string; stacks?: number },
): string | undefined {
  const def = world.setup.statuses[applied.status];
  if (!def || !enemy.alive) return undefined;
  const existing = enemy.statuses.find((status) => status.def.id === def.id);
  const stacks = Math.min(def.maxStacks, (existing?.stacks ?? 0) + (applied.stacks ?? 1));
  if (def.becomes && stacks >= def.maxStacks) {
    removeStatus(enemy, def.id);
    return addStatus(world, enemy, { status: def.becomes });
  }
  const remaining = secondsToTicks(def.duration);
  if (existing) Object.assign(existing, { stacks, remaining });
  else enemy.statuses.push({ def, stacks, remaining });
  return def.id;
}

export function tickStatuses(world: World): void {
  for (const enemy of world.enemies) {
    if (!enemy.alive) continue;
    for (const status of enemy.statuses) {
      const power = 1 + (world.statusPower.get(status.def.id) ?? 0);
      const perSecond = (status.def.damagePerSecond ?? 0) * status.stacks * power;
      if (perSecond > 0) dealDamage(world, enemy, { amount: perSecond / TICK_RATE, direct: false });
      status.remaining -= 1;
    }
    enemy.statuses = enemy.statuses.filter((status) => status.remaining > 0);
  }
}
