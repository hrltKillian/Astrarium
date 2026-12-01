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
];
