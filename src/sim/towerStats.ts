import { distance } from '@/core/vec2';
import type { Action, TowerDef, TowerStat } from './definitions';
import { modified, type Modifier } from './stats';
import type { Tower, World } from './world';

/**
 * Derived tower stats (GDD §14.6): recomputed when the layout changes, never every tick.
 * For now their modifiers come from the supports in range (GDD §4.4); resonances, levels and
 * relics will add theirs here.
 */
export type TowerStats = Readonly<Record<TowerStat, number>>;

const STATS: readonly TowerStat[] = [
  'range',
  'damage',
  'attackSpeed',
  'critChance',
  'critMultiplier',
];
const DEFAULT_CRIT_MULTIPLIER = 1.5;

export function baseStats(def: TowerDef): TowerStats {
  const crit = 'crit' in def ? def.crit : undefined;
  return {
    range: def.range,
    damage: 1,
    attackSpeed: 1,
    critChance: crit?.chance ?? 0,
    critMultiplier: crit?.multiplier ?? DEFAULT_CRIT_MULTIPLIER,
  };
}

function statsWith(def: TowerDef, modifiers: readonly Modifier<TowerStat>[]): TowerStats {
  const base = baseStats(def);
  const stats = Object.fromEntries(
    STATS.map((stat) => [stat, modified(base[stat], stat, modifiers)]),
  ) as Record<TowerStat, number>;
  return stats;
}

/** What a tower's hits do once its stats apply: damage scaled, critical chance attached. */
export function strikeOf(def: TowerDef, stats: TowerStats): readonly Action[] {
  if (!('onHit' in def)) return [];
  const crit =
    stats.critChance > 0 ? { chance: stats.critChance, multiplier: stats.critMultiplier } : null;
  return def.onHit.map((action) =>
    action.type === 'damage'
      ? { ...action, amount: action.amount * stats.damage, ...(crit && { crit }) }
      : action,
  );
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
    tower.strike = strikeOf(tower.def, tower.stats);
    tower.boostedBy = supports.map((support) => support.id);
  }
}
