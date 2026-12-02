import type { Rarity } from '@/run/definitions';
import { defineTower } from '@/sim/definitions';

/**
 * Pale Moon Wolf (pulse): a howl around it that wounds a little and slows.
 * Branch A, Frost Howl: chills twice as hard. Branch B, Pack Howl: wider and fiercer.
 */
/** How rare it is in the reliquaries (GDD §6). */
export const rarity: Rarity = 'rare';

export default defineTower({
  id: 'pale_moon_wolf',
  archetype: 'pulse',
  school: 'rime',
  cost: 70,
  range: 1.6,
  cooldown: 1.8,
  onHit: [
    { type: 'damage', amount: 3 },
    { type: 'applyStatus', status: 'slow' },
  ],
  branches: {
    A: {
      changes: {
        onHit: [
          { type: 'damage', amount: 3 },
          { type: 'applyStatus', status: 'slow', stacks: 2 },
        ],
      },
    },
    B: {
      modifiers: [
        { stat: 'range', op: 'add', value: 0.6 },
        { stat: 'damage', op: 'increased', value: 1 },
      ],
    },
  },
  visual: 'tower/pale_moon_wolf',
});
