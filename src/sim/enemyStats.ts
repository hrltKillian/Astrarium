import type { EnemyStat } from './definitions';
import { modified, type Modifier } from './stats';
import type { Enemy } from './world';

/**
 * An enemy's stats after the modifiers of its statuses (GDD §14.6). Computed when read:
 * statuses change every few ticks and an enemy rarely carries more than a few.
 */
function statusModifiers(enemy: Enemy): Modifier<EnemyStat>[] {
  return enemy.statuses.flatMap((status) =>
    (status.def.modifiers ?? []).map((modifier) =>
      modifier.op === 'add' || modifier.op === 'increased'
        ? { ...modifier, value: modifier.value * status.stacks }
        : modifier,
    ),
  );
}

const BASES: Readonly<Record<EnemyStat, (enemy: Enemy) => number>> = {
  speed: (enemy) => enemy.def.speed,
  armor: (enemy) => enemy.def.armor,
  damageTaken: () => 1,
};

export function enemyStat(enemy: Enemy, stat: EnemyStat): number {
  return Math.max(0, modified(BASES[stat](enemy), stat, statusModifiers(enemy)));
}
