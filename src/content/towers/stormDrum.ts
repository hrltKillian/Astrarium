import type { Rarity } from '@/run/definitions';
import { defineTower } from '@/sim/definitions';

/**
 * Storm Drum (pulse, GDD §4.5): a thunderclap around it that stuns the Hollow for a moment.
 * Branch A, War Drum: longer reach. Branch B, Thunder Drum: electrifies as it stuns.
 */
/** How rare it is in the reliquaries (GDD §6). */
export const rarity: Rarity = 'rare';

export default defineTower({
  id: 'storm_drum',
  archetype: 'pulse',
  school: 'tempest',
  cost: 95,
  range: 1.5,
  cooldown: 3,
  onHit: [
    { type: 'damage', amount: 8 },
    { type: 'applyStatus', status: 'stunned' },
  ],
  branches: {
    A: { modifiers: [{ stat: 'range', op: 'add', value: 0.7 }] },
    B: {
      changes: {
        onHit: [
          { type: 'damage', amount: 10 },
          { type: 'applyStatus', status: 'stunned' },
          { type: 'applyStatus', status: 'electrified' },
        ],
      },
    },
  },
  visual: 'tower/storm_drum',
});
