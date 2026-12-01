import type { WaveDef, WaveGroup } from '@/sim/definitions';

/**
 * The ten waves of the act 1 combat (GDD §15), to be balanced with the headless simulation.
 * Groups with affixes bring elites (GDD §4.8).
 */
function group(enemy: string, spec: Omit<WaveGroup, 'enemy'>): WaveGroup {
  return { enemy, ...spec };
}

export const ACT1_WAVES: readonly WaveDef[] = [
  { groups: [group('prowler', { count: 6, every: 1.2, delay: 0 })] },
  { groups: [group('prowler', { count: 10, every: 1, delay: 0 })] },
  {
    groups: [
      group('prowler', { count: 8, every: 0.9, delay: 0 }),
      group('ink_crow', { count: 3, every: 1.5, delay: 4 }),
    ],
  },
  {
    groups: [
      group('prowler', { count: 8, every: 0.8, delay: 0 }),
      group('ink_swarm', { count: 3, every: 2, delay: 2 }),
      group('colossus', { count: 1, every: 1, delay: 6 }),
    ],
  },
  {
    groups: [
      group('ink_crow', { count: 8, every: 0.8, delay: 0 }),
      group('splitter', { count: 4, every: 1.5, delay: 2 }),
    ],
  },
  {
    groups: [
      group('colossus', { count: 3, every: 3, delay: 0 }),
      group('prowler', { count: 10, every: 0.6, delay: 1, affixes: ['hasty'] }),
    ],
  },
  {
    groups: [
      group('ink_swarm', { count: 5, every: 1.5, delay: 0 }),
      group('splitter', { count: 6, every: 1, delay: 3 }),
      group('ink_crow', { count: 6, every: 1, delay: 5 }),
    ],
  },
  {
    groups: [
      group('colossus', { count: 4, every: 2.5, delay: 0, affixes: ['armored'] }),
      group('ink_crow', { count: 10, every: 0.7, delay: 3, affixes: ['ghostly'] }),
    ],
  },
  {
    groups: [
      group('prowler', { count: 24, every: 0.4, delay: 0 }),
      group('splitter', { count: 4, every: 2, delay: 2, affixes: ['regenerating'] }),
      group('colossus', { count: 3, every: 3, delay: 4, affixes: ['explosive'] }),
    ],
  },
  {
    groups: [
      group('colossus', { count: 6, every: 2, delay: 0, affixes: ['enraged'] }),
      group('ink_swarm', { count: 6, every: 1, delay: 2 }),
      group('prowler', { count: 20, every: 0.4, delay: 3, affixes: ['pyre_resistant'] }),
      group('ink_crow', { count: 10, every: 0.6, delay: 6 }),
    ],
  },
];
