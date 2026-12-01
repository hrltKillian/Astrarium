import type { ProphecyDef } from '@/sim/prophecies';

/**
 * Aléa's prophecies (GDD §7.2), provisional until the content phase (P7: about fifteen, the
 * risky ones among them). Each goal is data; its texts are keyed by its id.
 */
export const PROPHECIES: readonly ProphecyDef[] = [
  { id: 'unbroken', goal: { kind: 'noLeak' }, reward: { glimmer: 20, fortune: 10 } },
  { id: 'harvest', goal: { kind: 'kills', count: 12 }, reward: { glimmer: 15, fortune: 10 } },
  {
    id: 'frozen_toll',
    goal: { kind: 'kills', count: 4, status: 'frozen' },
    reward: { glimmer: 25, fortune: 15 },
  },
  {
    id: 'embers',
    goal: { kind: 'kills', count: 5, status: 'burn' },
    reward: { glimmer: 25, fortune: 15 },
  },
  {
    id: 'convergence',
    goal: { kind: 'reactions', count: 3 },
    reward: { glimmer: 30, fortune: 25 },
  },
  { id: 'steady_hand', goal: { kind: 'kills', count: 8 }, reward: { glimmer: 10, fortune: 5 } },
  {
    id: 'shatter',
    goal: { kind: 'kills', count: 6, status: 'frozen' },
    reward: { glimmer: 30, fortune: 20 },
  },
  {
    id: 'storm_toll',
    goal: { kind: 'kills', count: 5, status: 'electrified' },
    reward: { glimmer: 25, fortune: 15 },
  },
  {
    id: 'pyre_feast',
    goal: { kind: 'kills', count: 8, status: 'burn' },
    reward: { glimmer: 35, fortune: 20 },
  },
  {
    id: 'standstill',
    goal: { kind: 'kills', count: 6, status: 'slow' },
    reward: { glimmer: 20, fortune: 10 },
  },
  { id: 'chorus', goal: { kind: 'reactions', count: 2 }, reward: { glimmer: 20, fortune: 15 } },
  { id: 'bastion', goal: { kind: 'noLeak' }, reward: { glimmer: 15, fortune: 15 } },
  { id: 'harvest_moon', goal: { kind: 'kills', count: 20 }, reward: { glimmer: 30, fortune: 20 } },
  {
    id: 'thunderclap',
    goal: { kind: 'kills', count: 4, status: 'stunned' },
    reward: { glimmer: 25, fortune: 15 },
  },
  {
    id: 'great_chorus',
    goal: { kind: 'reactions', count: 5 },
    reward: { glimmer: 45, fortune: 30 },
  },
];
