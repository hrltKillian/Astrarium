import { secondsToTicks, TICK_RATE } from '@/core/fixedLoop';
import { harm } from './damage';
import type { StatusId } from './definitions';
import type { Enemy, World } from './world';

/** Lasting effects on enemies (GDD §4.5). Reapplying a status refreshes it and keeps the stronger one. */
export interface StatusInstance {
  readonly id: StatusId;
  magnitude: number;
  /** Ticks left. */
  remaining: number;
}

/** Slows never stop an enemy completely. */
const MAX_SLOW = 0.8;

const ON_TICK: Readonly<
  Partial<Record<StatusId, (world: World, enemy: Enemy, status: StatusInstance) => void>>
> = {
  burn: (world, enemy, status) => {
    harm(world, enemy, status.magnitude / TICK_RATE);
  },
};

export function addStatus(
  enemy: Enemy,
  applied: { status: StatusId; magnitude: number; duration: number },
): void {
  const remaining = secondsToTicks(applied.duration);
  const existing = enemy.statuses.find((status) => status.id === applied.status);
  if (!existing) {
    enemy.statuses.push({ id: applied.status, magnitude: applied.magnitude, remaining });
    return;
  }
  existing.magnitude = Math.max(existing.magnitude, applied.magnitude);
  existing.remaining = Math.max(existing.remaining, remaining);
}

export function tickStatuses(world: World): void {
  for (const enemy of world.enemies) {
    if (!enemy.alive) continue;
    for (const status of enemy.statuses) {
      ON_TICK[status.id]?.(world, enemy, status);
      status.remaining -= 1;
    }
    enemy.statuses = enemy.statuses.filter((status) => status.remaining > 0);
  }
}

/** Multiplier applied to an enemy's speed by its slows. */
export function speedFactor(enemy: Enemy): number {
  const slow = enemy.statuses.reduce(
    (strongest, s) => (s.id === 'slow' ? Math.max(strongest, s.magnitude) : strongest),
    0,
  );
  return 1 - Math.min(slow, MAX_SLOW);
}
