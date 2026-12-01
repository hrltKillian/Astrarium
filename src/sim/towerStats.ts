import { distance } from '@/core/vec2';
import type { TowerDef, TowerStat } from './definitions';
import { modified, type Modifier } from './stats';
import type { Tower, World } from './world';

/**
 * Derived tower stats (GDD §14.6): recomputed when the layout changes, never every tick.
 * For now their modifiers come from the supports in range (GDD §4.4); resonances, levels and
 * relics will add theirs here.
 */
export type TowerStats = Readonly<Record<TowerStat, number>>;

export function baseStats(def: TowerDef): TowerStats {
  return { range: def.range, damage: 1, attackSpeed: 1 };
}

function statsWith(def: TowerDef, modifiers: readonly Modifier<TowerStat>[]): TowerStats {
  const base = baseStats(def);
  return {
    range: modified(base.range, 'range', modifiers),
    damage: modified(base.damage, 'damage', modifiers),
    attackSpeed: modified(base.attackSpeed, 'attackSpeed', modifiers),
  };
}

/** Supports lend their modifiers to the attacking towers within their range. */
function supportsOf(world: World, tower: Tower): Tower[] {
  if (tower.def.archetype === 'support') return [];
  return world.towers.filter(
    (other) =>
      other.def.archetype === 'support' &&
      distance(other.position, tower.position) <= other.def.range,
  );
}

export function refreshTowerStats(world: World): void {
  for (const tower of world.towers) {
    const supports = supportsOf(world, tower);
    const modifiers = supports.flatMap((support) =>
      support.def.archetype === 'support' ? support.def.buffs : [],
    );
    tower.stats = statsWith(tower.def, modifiers);
    tower.boostedBy = supports.map((support) => support.id);
  }
}
