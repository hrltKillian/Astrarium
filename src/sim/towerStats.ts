import { distance } from '@/core/vec2';
import type { Action, TowerDef, TowerStat } from './definitions';
import { blessingModifiers } from './blessings';
import { linkModifiers } from './links';
import { turned } from './turns';
import { modified, type Modifier } from './stats';
import { resonanceModifiers } from './resonances';
import { ownedTowerModifiers, transformTower } from './owned';
import { isBuildable, terrainTowerModifiers } from './terrain';
import { effectiveDef, stagesOf, towerRank, type TowerGrowth } from './towerStages';
import type { Tower, World } from './world';

/**
 * Derived tower stats (GDD §14.6): recomputed when the layout changes, never every tick.
 * Their modifiers come from the tower's stages, rank and school resonance, and from the
 * supports in range (GDD §4.4, §4.5); relics will add theirs here.
 */
export type TowerStats = Readonly<Record<TowerStat, number>>;

const STATS: readonly TowerStat[] = [
  'range',
  'damage',
  'attackSpeed',
  'critChance',
  'critMultiplier',
  'echo',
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
    echo: 0,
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
      ? {
          ...action,
          amount: action.amount * stats.damage,
          school: def.school,
          ...(crit && { crit }),
        }
      : action,
  );
}

/** Supports lend their modifiers to the attacking towers within their range (after levels). */
function supportsOf(world: World, tower: Tower): Tower[] {
  if (tower.def.archetype === 'support') return [];
  return world.towers.filter(
    (other) =>
      other.def.archetype === 'support' &&
      isBuildable(world, other.tile) &&
      distance(other.position, tower.position) <= other.stats.range,
  );
}

/**
 * Modifiers a tower owes to itself, its school and its place: its stages, its rank, its
 * resonance, what owners lend it, the terrain it stands on (GDD §5.2), the avatar's aura and
 * Merid's lines (GDD §7.1).
 */
function ownModifiers(world: World, tower: TowerGrowth): Modifier<TowerStat>[] {
  const stages = stagesOf(world, tower).flatMap((stage) => stage.modifiers ?? []);
  const rank = towerRank(world, tower);
  const ranked = rank === 1 ? [] : world.setup.rules.progression.ranks[rank];
  return [
    ...stages,
    ...ranked,
    ...resonanceModifiers(world, tower),
    ...ownedTowerModifiers(world, tower),
    ...(tower.tile ? terrainTowerModifiers(world, tower.tile) : []),
    ...blessingModifiers(world, tower.tile),
    ...(tower.dispelled ? [] : [...auraModifiers(world, tower), ...linkModifiers(world, tower.id)]),
  ];
}

/** The avatar's aura, for the towers standing within it (GDD §4.7). */
function auraModifiers(world: World, tower: TowerGrowth): readonly Modifier<TowerStat>[] {
  const { avatar } = world;
  const inside = tower.id !== undefined && avatar.inAura.includes(tower.id);
  return inside ? (avatar.def.aura?.modifiers ?? []) : [];
}

/** The definition a tower fights with: its stages, its turn of the wave, then what owners change. */
function definitionOf(world: World, tower: TowerGrowth): TowerDef {
  return transformTower(world, turned(world, effectiveDef(tower.base, stagesOf(world, tower))));
}

function redefine(world: World, tower: Tower): void {
  tower.def = definitionOf(world, tower);
}

/** What a tower would be at a stage, away from any support: previews for the tooltips. */
export interface TowerPreview {
  def: TowerDef;
  stats: TowerStats;
  strike: readonly Action[];
}

export function previewTower(world: World, growth: TowerGrowth): TowerPreview {
  const def = definitionOf(world, growth);
  const stats = statsWith(def, ownModifiers(world, growth));
  return { def, stats, strike: strikeOf(def, stats) };
}

function refresh(
  tower: Tower,
  modifiers: readonly Modifier<TowerStat>[],
  boostedBy: Tower[],
): void {
  tower.stats = statsWith(tower.def, modifiers);
  tower.strike = strikeOf(tower.def, tower.stats);
  tower.boostedBy = boostedBy.map((support) => support.id);
}

/** Supports first, on their own modifiers alone, so their reach is known for the others. */
export function refreshTowerStats(world: World): void {
  for (const tower of world.towers) redefine(world, tower);
  const isSupport = (tower: Tower): boolean => tower.def.archetype === 'support';
  for (const support of world.towers.filter(isSupport)) {
    refresh(support, ownModifiers(world, support), []);
  }
  for (const tower of world.towers.filter((candidate) => !isSupport(candidate))) {
    const supports = tower.dispelled > 0 ? [] : supportsOf(world, tower);
    const lent = supports.flatMap((support) =>
      support.def.archetype === 'support' ? support.def.buffs : [],
    );
    refresh(tower, [...ownModifiers(world, tower), ...lent], supports);
  }
}
