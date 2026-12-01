import type { EnemyStat } from './definitions';
import { modified, type Modifier } from './stats';
import { ownedEnemyModifiers } from './owned';
import { terrainEnemyModifiers } from './terrain';
import { traitModifiers } from './traits';
import type { Enemy, World } from './world';

/**
 * An enemy's stats after the modifiers of its statuses (GDD §14.6). Computed when read:
 * statuses change every few ticks and an enemy rarely carries more than a few. Stacks and the
 * resonance power of a status (GDD §4.5) scale its add and increased modifiers. Traits and the
 * auras of nearby enemies add theirs (GDD §4.8), and so does the ground (GDD §5.2).
 */
function statusModifiers(world: World, enemy: Enemy): Modifier<EnemyStat>[] {
  return enemy.statuses.flatMap((status) => {
    const scale = status.stacks * (1 + (world.statusPower.get(status.def.id) ?? 0));
    return (status.def.modifiers ?? []).map((modifier) =>
      modifier.op === 'add' || modifier.op === 'increased'
        ? { ...modifier, value: modifier.value * scale }
        : modifier,
    );
  });
}

const BASES: Readonly<Record<EnemyStat, (enemy: Enemy) => number>> = {
  speed: (enemy) => enemy.def.speed,
  armor: (enemy) => enemy.def.armor,
  damageTaken: () => 1,
};

export function enemyStat(world: World, enemy: Enemy, stat: EnemyStat): number {
  const modifiers = [
    ...statusModifiers(world, enemy),
    ...traitModifiers(world, enemy),
    ...ownedEnemyModifiers(world),
    ...terrainEnemyModifiers(world, enemy),
  ];
  return Math.max(0, modified(BASES[stat](enemy), stat, modifiers));
}
