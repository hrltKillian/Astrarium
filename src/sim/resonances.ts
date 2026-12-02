import type { SchoolId } from '@/core/tokens';
import { runActionsAround } from './actions';
import type { ResonanceDef, ResonanceTier, TowerDef, TowerStat } from './definitions';
import type { Modifier } from './stats';
import { addHook, removeByOwner } from './triggers';
import type { TowerGrowth } from './towerStages';
import { turned } from './turns';
import type { World } from './world';

/**
 * School resonances (GDD §4.5): derived from the layout, recomputed only when it changes
 * (GDD §14.6). Their on-kill effects hang on the TriggerBus under one owner, taken down and
 * hung again at each change.
 */
const OWNER = 'resonance';
const TIERS = [2, 4, 6] as const;
const LAST_TIER = 6;

/** A tower counts for the school it fights with this wave (the Wheel turns, GDD §7.2). */
function schoolOf(world: World, base: TowerDef): SchoolId {
  return turned(world, base).school;
}

/** Towers of each school on the map. */
function countSchools(world: World): Map<SchoolId, number> {
  const counts = new Map<SchoolId, number>();
  for (const tower of world.towers) {
    const school = schoolOf(world, tower.base);
    counts.set(school, (counts.get(school) ?? 0) + 1);
  }
  return counts;
}

/** The next tier a school can reach with more towers (the last one once it is reached). */
export function nextTier(count: number): number {
  return TIERS.find((tier) => count < tier) ?? LAST_TIER;
}

function reachedTiers(def: ResonanceDef, count: number): ResonanceTier[] {
  return TIERS.filter((tier) => count >= tier).flatMap((tier) => def.tiers[tier] ?? []);
}

function activeTiers(world: World): { school: SchoolId; tier: ResonanceTier }[] {
  return world.setup.resonances.flatMap((def) =>
    reachedTiers(def, world.schoolCounts.get(def.school) ?? 0).map((tier) => ({
      school: def.school,
      tier,
    })),
  );
}

function hangOnKill(
  world: World,
  school: SchoolId,
  effect: NonNullable<ResonanceTier['onKill']>,
): void {
  addHook(world, {
    owner: OWNER,
    on: 'enemyKilled',
    priority: 0,
    handle: (current, { enemy }) => {
      if (!enemy.statuses.some((status) => status.def.id === effect.status)) return;
      const at = enemy.position;
      runActionsAround(current, { center: at, radius: effect.radius }, effect.actions);
      current.fx.push({ type: 'explosion', at, radius: effect.radius, school });
    },
  });
}

export function refreshResonances(world: World): void {
  world.schoolCounts = countSchools(world);
  world.statusPower = new Map();
  removeByOwner(world, OWNER);
  for (const { school, tier } of activeTiers(world)) {
    const boost = tier.statusPower;
    if (boost) {
      world.statusPower.set(boost.status, (world.statusPower.get(boost.status) ?? 0) + boost.power);
    }
    if (tier.onKill) hangOnKill(world, school, tier.onKill);
  }
}

/** Modifiers a tower owes to its school's resonance. */
export function resonanceModifiers(world: World, tower: TowerGrowth): Modifier<TowerStat>[] {
  return activeTiers(world)
    .filter(({ school }) => school === schoolOf(world, tower.base))
    .flatMap(({ tier }) => tier.towerModifiers ?? []);
}
