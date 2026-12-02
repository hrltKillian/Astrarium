import type { Rarity } from '@/run/definitions';
import { defineTower } from '@/sim/definitions';

/**
 * Frozen Bell (pulse, GDD §4.5): a slow, deep toll that freezes every Hollow around it.
 * Branch A, Great Bell: tolls wider. Branch B, Carillon: tolls twice as often, more gently.
 */
/** How rare it is in the reliquaries (GDD §6). */
export const rarity: Rarity = 'epic';

export default defineTower({
  id: 'frozen_bell',
  archetype: 'pulse',
  school: 'rime',
  cost: 110,
  range: 1.8,
  cooldown: 4.5,
  onHit: [
    { type: 'damage', amount: 6 },
    { type: 'applyStatus', status: 'frozen' },
  ],
  branches: {
    A: { modifiers: [{ stat: 'range', op: 'add', value: 0.8 }] },
    B: {
      changes: {
        cooldown: 2.2,
        onHit: [
          { type: 'damage', amount: 4 },
          { type: 'applyStatus', status: 'slow', stacks: 2 },
        ],
      },
    },
  },
  visual: 'tower/frozen_bell',
});
