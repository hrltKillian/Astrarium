import type { WaveDef, WaveGroup } from '@/sim/definitions';
import { colossus, inkCrow, prowler } from './enemies';

/** The ten waves of the P1 combat (GDD §15), to be balanced with the headless simulation. */
function group(enemy: { id: string }, spec: Omit<WaveGroup, 'enemy'>): WaveGroup {
  return { enemy: enemy.id, ...spec };
}

export const ACT1_WAVES: readonly WaveDef[] = [
  { groups: [group(prowler, { count: 6, every: 1.2, delay: 0 })] },
  { groups: [group(prowler, { count: 10, every: 1, delay: 0 })] },
  {
    groups: [
      group(prowler, { count: 8, every: 0.9, delay: 0 }),
      group(inkCrow, { count: 3, every: 1.5, delay: 4 }),
    ],
  },
  {
    groups: [
      group(prowler, { count: 12, every: 0.8, delay: 0 }),
      group(colossus, { count: 1, every: 1, delay: 6 }),
    ],
  },
  {
    groups: [
      group(inkCrow, { count: 8, every: 0.8, delay: 0 }),
      group(prowler, { count: 10, every: 0.7, delay: 2 }),
    ],
  },
  {
    groups: [
      group(colossus, { count: 3, every: 3, delay: 0 }),
      group(prowler, { count: 14, every: 0.6, delay: 1 }),
    ],
  },
  {
    groups: [
      group(prowler, { count: 20, every: 0.5, delay: 0 }),
      group(inkCrow, { count: 6, every: 1, delay: 5 }),
    ],
  },
  {
    groups: [
      group(colossus, { count: 5, every: 2.5, delay: 0 }),
      group(inkCrow, { count: 10, every: 0.7, delay: 3 }),
    ],
  },
  {
    groups: [
      group(prowler, { count: 30, every: 0.4, delay: 0 }),
      group(colossus, { count: 4, every: 3, delay: 4 }),
    ],
  },
  {
    groups: [
      group(colossus, { count: 8, every: 2, delay: 0 }),
      group(prowler, { count: 30, every: 0.4, delay: 2 }),
      group(inkCrow, { count: 12, every: 0.6, delay: 6 }),
    ],
  },
];
