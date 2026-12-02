import type { Rarity } from '@/run/definitions';
import { defineTower } from '@/sim/definitions';

/**
 * Votive Rod (chain): lightning that leaps from one Hollow to the next, weaker at each leap.
 * Branch A, Tempest: more leaps, which weaken less. Branch B, Blessed Rod: fewer leaps, but
 * often critical.
 */
/** How rare it is in the reliquaries (GDD §6). */
export const rarity: Rarity = 'common';

export default defineTower({
  id: 'votive_rod',
  archetype: 'chain',
  school: 'tempest',
  cost: 80,
  range: 2.5,
  cooldown: 1.4,
  onHit: [
    { type: 'damage', amount: 14 },
    { type: 'applyStatus', status: 'electrified' },
  ],
  chain: { jumps: 3, jumpRange: 1.6, falloff: 0.75 },
  branches: {
    A: { changes: { chain: { jumps: 6, jumpRange: 1.8, falloff: 0.85 } } },
    B: {
      changes: {
        chain: { jumps: 1, jumpRange: 1.6, falloff: 0.75 },
        crit: { chance: 0.35, multiplier: 2.5 },
      },
    },
  },
  visual: 'tower/votive_rod',
});
