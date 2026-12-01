import type { Branch, Rank } from './definitions';
import { effectiveDef, stagesOf } from './towerStages';
import { refreshTowerStats } from './towerStats';
import type { Tower, World } from './world';

/**
 * How a tower grows (GDD §4.3, §4.4): levels 2 and 3 for Glimmer, then a branch (level 4A or
 * 4B), and a rank per tower type for the whole run. A stage is data: modifiers on the stats,
 * fields it replaces. Selling gives back part of what was spent, all of it during the same wave.
 */
export interface UpgradeRequest {
  towerId: number;
  branch?: Branch;
}

/** Glimmer for the next step, or undefined when there is none (or a branch must be named). */
export function upgradeCost(world: World, tower: Tower, branch?: Branch): number | undefined {
  const { levelCosts, branchCost } = world.setup.rules.progression;
  const share =
    tower.level < 3
      ? levelCosts[tower.level - 1]
      : branch && !tower.branch
        ? branchCost
        : undefined;
  if (share === undefined || (tower.level === 3 && !tower.base.branches)) return undefined;
  return Math.round(tower.base.cost * share);
}

export function upgradeRefusal(world: World, request: UpgradeRequest): string | undefined {
  const tower = world.towers.find((candidate) => candidate.id === request.towerId);
  if (!tower) return 'combat.reject.unknownTower';
  if (tower.branch || (tower.level === 3 && !tower.base.branches)) return 'combat.reject.maxLevel';
  if (tower.level === 3 && !request.branch) return 'combat.reject.chooseBranch';
  const cost = upgradeCost(world, tower, request.branch);
  if (cost === undefined) return 'combat.reject.maxLevel';
  if (world.glimmer < cost) return 'combat.reject.notEnoughGlimmer';
  return undefined;
}

export function upgradeTower(world: World, request: UpgradeRequest): void {
  const reason = upgradeRefusal(world, request);
  const tower = world.towers.find((candidate) => candidate.id === request.towerId);
  const cost = tower && upgradeCost(world, tower, request.branch);
  if (reason !== undefined || !tower || cost === undefined) {
    world.fx.push({ type: 'commandRejected', reason: reason ?? 'combat.reject.unknownTower' });
    return;
  }
  world.glimmer -= cost;
  tower.spent += cost;
  if (tower.level < 3) tower.level += 1;
  else tower.branch = request.branch ?? null;
  tower.def = effectiveDef(tower.base, stagesOf(world, tower));
  refreshTowerStats(world);
  world.fx.push({ type: 'towerUpgraded', towerId: tower.id });
}

/** Glimmer a sale gives back now. */
export function sellValue(world: World, tower: Tower): number {
  if (tower.builtWave === world.waves.next) return tower.spent;
  return Math.floor(tower.spent * world.setup.rules.progression.refund);
}

export function sellTower(world: World, towerId: number): void {
  const tower = world.towers.find((candidate) => candidate.id === towerId);
  if (!tower) {
    world.fx.push({ type: 'commandRejected', reason: 'combat.reject.unknownTower' });
    return;
  }
  world.glimmer += sellValue(world, tower);
  world.towers = world.towers.filter((candidate) => candidate !== tower);
  refreshTowerStats(world);
  world.fx.push({ type: 'towerSold', at: tower.position });
}

/** Sets the rank of a tower type for the rest of the combat (the Grimoire's fusions, GDD §4.4). */
export function setRank(world: World, towerId: string, rank: Rank): void {
  world.ranks.set(towerId, rank);
  refreshTowerStats(world);
}
