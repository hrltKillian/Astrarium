import type { SchoolId } from '@/core/tokens';
import type { RunSetup } from '@/run/definitions';
import type { Profile } from './profile';

/**
 * Milestones (GDD §10): part of the content stays out of the reliquaries until a milestone is
 * reached — simpler first Nights, then new things to find. A milestone is a goal and what it
 * unlocks; the profile keeps the ones reached.
 */
export type MilestoneGoal =
  /** A combat won with this many towers of a school standing. */
  | { readonly kind: 'schoolTowers'; readonly school: SchoolId; readonly count: number }
  | { readonly kind: 'nightsEnded'; readonly count: number }
  | { readonly kind: 'nightsWon'; readonly count: number }
  /** A Night ended with this much Corruption. */
  | { readonly kind: 'corruption'; readonly at: number };

export interface MilestoneDef {
  readonly id: string;
  readonly goal: MilestoneGoal;
  /** Towers, spells or relics of the loot. */
  readonly unlocks: readonly string[];
}

/** What a moment of play offers the milestones: a combat won, or a Night ended. */
export type Moment =
  | { readonly kind: 'combatWon'; readonly schools: readonly SchoolId[] }
  | { readonly kind: 'nightEnded'; readonly corruption: number };

function meets(goal: MilestoneGoal, profile: Profile, moment: Moment): boolean {
  switch (goal.kind) {
    case 'schoolTowers':
      return (
        moment.kind === 'combatWon' &&
        moment.schools.filter((school) => school === goal.school).length >= goal.count
      );
    case 'nightsEnded':
      return profile.nightsEnded >= goal.count;
    case 'nightsWon':
      return profile.nightsWon >= goal.count;
    case 'corruption':
      return moment.kind === 'nightEnded' && moment.corruption >= goal.at;
  }
}

/** The milestones this moment reaches for the first time. */
export function reachedAt(
  profile: Profile,
  milestones: readonly MilestoneDef[],
  moment: Moment,
): MilestoneDef[] {
  return milestones.filter(
    (milestone) =>
      !profile.milestones.includes(milestone.id) && meets(milestone.goal, profile, moment),
  );
}

export function reach(profile: Profile, reached: readonly MilestoneDef[]): Profile {
  if (reached.length === 0) return profile;
  return { ...profile, milestones: [...profile.milestones, ...reached.map(({ id }) => id)] };
}

/** The Night's loot without what the milestones not yet reached keep locked. */
export function withUnlocks(
  setup: RunSetup,
  profile: Profile,
  milestones: readonly MilestoneDef[],
): RunSetup {
  const locked = new Set(
    milestones
      .filter((milestone) => !profile.milestones.includes(milestone.id))
      .flatMap((milestone) => milestone.unlocks),
  );
  const open = <T>(table: Readonly<Record<string, T>>) =>
    Object.fromEntries(Object.entries(table).filter(([id]) => !locked.has(id)));
  const { loot } = setup;
  return {
    ...setup,
    loot: { towers: open(loot.towers), spells: open(loot.spells), relics: open(loot.relics) },
  };
}
