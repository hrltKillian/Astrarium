import type { MilestoneDef } from '@/meta/milestones';

/**
 * The milestones of the demo (GDD §10): each school's later towers come with a combat won by
 * that school; the rarer spells and relics with Nights ended, won, or dark with Corruption.
 */
export const MILESTONES: readonly MilestoneDef[] = [
  {
    id: 'rime_choir',
    goal: { kind: 'schoolTowers', school: 'rime', count: 4 },
    unlocks: ['frozen_bell', 'boreal_mirror'],
  },
  {
    id: 'pyre_vigil',
    goal: { kind: 'schoolTowers', school: 'pyre', count: 4 },
    unlocks: ['comet_maker', 'drowned_sun_eye'],
  },
  {
    id: 'storm_rite',
    goal: { kind: 'schoolTowers', school: 'tempest', count: 4 },
    unlocks: ['storm_drum', 'tempest_bow'],
  },
  {
    id: 'first_dawn',
    goal: { kind: 'nightsEnded', count: 1 },
    unlocks: ['comet', 'black_candle', 'comet_dust'],
  },
  {
    id: 'shepherd_slain',
    goal: { kind: 'nightsWon', count: 1 },
    unlocks: ['glimmer_tide', 'pilgrims_bell'],
  },
  { id: 'deep_night', goal: { kind: 'corruption', at: 50 }, unlocks: ['moon_mirror'] },
];
