import type { Branch, Progression, Rank, TowerDef, TowerStage } from './definitions';
import type { Tower, World } from './world';

/**
 * Where a tower stands in its growth (GDD §4.4): the stages it has gone through, the
 * definition they give it, and the rank of its type. Read-only helpers shared by the stats and
 * the upgrades.
 */
/** What a tower's growth depends on: its kind, its level and its branch (real or previewed). */
export type TowerGrowth = Pick<Tower, 'base' | 'level' | 'branch'>;

/** The stages a tower has gone through, in order: shared levels, its own levels, its branch. */
export function stagesOf(world: World, tower: TowerGrowth): TowerStage[] {
  const { levels } = world.setup.rules.progression;
  const own = tower.base.levels;
  const stages: (TowerStage | undefined)[] = [];
  if (tower.level >= 2) stages.push(levels[0], own?.[0]);
  if (tower.level >= 3) stages.push(levels[1], own?.[1]);
  if (tower.branch) stages.push(tower.base.branches?.[tower.branch]);
  return stages.filter((stage) => stage !== undefined);
}

/** The tower as it fights now: its content definition with the changes of its stages. */
export function effectiveDef(base: TowerDef, stages: readonly TowerStage[]): TowerDef {
  return Object.assign({}, base, ...stages.map((stage) => stage.changes ?? {})) as TowerDef;
}

export function rankOf(world: World, towerId: string): Rank {
  return world.ranks.get(towerId) ?? 1;
}

/** The tower at every stage it can reach: level 1, level 3, and each branch (content checks). */
export function everyStage(tower: TowerDef, progression: Progression): TowerDef[] {
  const levels = [
    progression.levels[0],
    tower.levels?.[0],
    progression.levels[1],
    tower.levels?.[1],
  ];
  const reached = levels.filter((stage) => stage !== undefined);
  const branches = Object.entries(tower.branches ?? {}) as [Branch, TowerStage][];
  return [
    tower,
    effectiveDef(tower, reached),
    ...branches.map(([, branch]) => effectiveDef(tower, [...reached, branch])),
  ];
}
