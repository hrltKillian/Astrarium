import { describe, expect, it } from 'vitest';
import { TEST_RUN_SETUP } from '@/run/testSetup';
import { reach, reachedAt, withUnlocks, type MilestoneDef } from './milestones';
import { NEW_PROFILE } from './profile';

/** Milestones (GDD §10): content kept out of the reliquaries until a goal is reached. */
const MILESTONES: readonly MilestoneDef[] = [
  { id: 'pyre', goal: { kind: 'schoolTowers', school: 'pyre', count: 2 }, unlocks: ['mortar'] },
  { id: 'won', goal: { kind: 'nightsWon', count: 1 }, unlocks: ['crown'] },
  { id: 'dark', goal: { kind: 'corruption', at: 50 }, unlocks: ['blast'] },
];

describe('milestones', () => {
  it('keep their content out of the reliquaries until reached', () => {
    const { loot } = withUnlocks(TEST_RUN_SETUP, NEW_PROFILE, MILESTONES);
    expect(['mortar' in loot.towers, 'crown' in loot.relics, 'blast' in loot.spells]).toEqual([
      false,
      false,
      false,
    ]);
    const reached = reach(NEW_PROFILE, MILESTONES.slice(0, 1));
    expect('mortar' in withUnlocks(TEST_RUN_SETUP, reached, MILESTONES).loot.towers).toBe(true);
  });

  it('are reached by the right moment, once', () => {
    const won = { kind: 'combatWon', schools: ['pyre', 'pyre', 'rime'] } as const;
    expect(reachedAt(NEW_PROFILE, MILESTONES, won).map(({ id }) => id)).toEqual(['pyre']);
    const night = { kind: 'nightEnded', corruption: 60 } as const;
    const veteran = { ...NEW_PROFILE, nightsWon: 1, milestones: ['pyre'] };
    expect(reachedAt(veteran, MILESTONES, night).map(({ id }) => id)).toEqual(['won', 'dark']);
    expect(reachedAt(veteran, MILESTONES, won)).toEqual([MILESTONES[1]]);
  });
});
