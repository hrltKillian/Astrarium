import { defineAct } from '@/run/definitions';
import { act1Trail } from '../sanctuaries';

/** Act 1, the Shepherd (GDD §2.1, §5.1): seven rows, two or three stars wide. */
export default defineAct({
  id: 'act1',
  rows: 7,
  width: [2, 3],
  kinds: [
    { kind: 'combat', weight: 45 },
    { kind: 'elite', weight: 12, fromRow: 2 },
    { kind: 'crypt', weight: 12 },
    { kind: 'merchant', weight: 8 },
    { kind: 'omen', weight: 15 },
    { kind: 'altar', weight: 8 },
  ],
  restKinds: ['altar', 'merchant'],
  influences: ['secondary_breach', 'ley_line', 'stone_altar', 'nebula', 'ink_rift', 'star_well'],
  sanctuaries: [act1Trail],
  families: ['prowler', 'colossus', 'ink_crow', 'ink_swarm', 'splitter', 'carrier'],
  laterFamilies: { fromRow: 2, families: ['veiled', 'cantor', 'breaker', 'spectre', 'snuffer'] },
  elites: ['ink_mother'],
  boss: 'ink_shepherd',
  affixes: ['armored', 'hasty', 'regenerating', 'ghostly', 'explosive', 'enraged'],
  blackStars: 1,
  pace: { firstWave: 24, perWave: 12, perRow: 10 },
});
