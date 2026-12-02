import type { SchoolId } from '@/core/tokens';
import type { EnemyStat, TowerDef, TowerStat } from './definitions';
import type { Modifier } from './stats';
import { removeByOwner } from './triggers';
import type { TowerGrowth } from './towerStages';
import { schoolOf } from './turns';
import type { World } from './world';

/**
 * Effects hung on the combat by an owner (GDD §14.6): relics now, talents, prophecies and
 * characters later. Besides its TriggerBus hooks, an owner may lend modifiers to towers or
 * enemies, change how towers fight, and keep counters. The systems read these without knowing
 * any owner; taking an owner down removes everything it hung.
 */
export interface TowerLoan {
  /** Only the towers of this school; all of them when absent. */
  readonly school?: SchoolId;
  /** Only the towers of these types; all of them when absent. */
  readonly towers?: readonly string[];
  readonly modifiers: readonly Modifier<TowerStat>[];
}

export interface OwnedEffects {
  towerModifiers: Map<string, TowerLoan>;
  enemyModifiers: Map<string, readonly Modifier<EnemyStat>[]>;
  /** Changes to how towers fight, applied after their stages. */
  towerTransforms: Map<string, (def: TowerDef) => TowerDef>;
  /** Plain numbers, so a save can keep them (a relic's kill count…). */
  counters: Map<string, number>;
}

export function createOwnedEffects(): OwnedEffects {
  return {
    towerModifiers: new Map(),
    enemyModifiers: new Map(),
    towerTransforms: new Map(),
    counters: new Map(),
  };
}

export function ownedTowerModifiers(world: World, tower: TowerGrowth): Modifier<TowerStat>[] {
  return [...world.owned.towerModifiers.values()].flatMap((loan) => {
    const school = loan.school === undefined || loan.school === schoolOf(world, tower.base);
    const type = loan.towers === undefined || loan.towers.includes(tower.base.id);
    return school && type ? loan.modifiers : [];
  });
}

/** Lent to every enemy alike. */
export function ownedEnemyModifiers(world: World): Modifier<EnemyStat>[] {
  return [...world.owned.enemyModifiers.values()].flat();
}

export function transformTower(world: World, def: TowerDef): TowerDef {
  let changed = def;
  for (const transform of world.owned.towerTransforms.values()) changed = transform(changed);
  return changed;
}

export function lendTowerModifiers(world: World, owner: string, loan: TowerLoan): void {
  world.owned.towerModifiers.set(owner, loan);
}

export function lendEnemyModifiers(
  world: World,
  owner: string,
  modifiers: readonly Modifier<EnemyStat>[],
): void {
  world.owned.enemyModifiers.set(owner, modifiers);
}

export function withdrawEnemyModifiers(world: World, owner: string): void {
  world.owned.enemyModifiers.delete(owner);
}

export function changeTowers(
  world: World,
  owner: string,
  transform: (def: TowerDef) => TowerDef,
): void {
  world.owned.towerTransforms.set(owner, transform);
}

/** Adds to an owner's counter and returns its new value. */
export function count(world: World, key: string, by = 1): number {
  const value = (world.owned.counters.get(key) ?? 0) + by;
  world.owned.counters.set(key, value);
  return value;
}

/** Takes down everything an owner hung (its counters stay, for a later return). */
export function releaseOwner(world: World, owner: string): void {
  removeByOwner(world, owner);
  world.owned.towerModifiers.delete(owner);
  world.owned.enemyModifiers.delete(owner);
  world.owned.towerTransforms.delete(owner);
}
