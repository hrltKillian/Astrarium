import type { Rarity } from '@/run/definitions';
import { defineTower } from '@/sim/definitions';

/**
 * Crowned Salamander (cone, GDD §4.5): a short-range breath of fire.
 * Branch A, Wide Breath: a much wider cone. Branch B, Fire Dart: a narrow, long and fierce jet.
 */
/** How rare it is in the reliquaries (GDD §6). */
export const rarity: Rarity = 'epic';

export default defineTower({
  id: 'crowned_salamander',
  archetype: 'cone',
  school: 'pyre',
  cost: 85,
  range: 1.8,
  cooldown: 1.1,
  onHit: [
    { type: 'damage', amount: 6 },
    { type: 'applyStatus', status: 'burn' },
  ],
  cone: { angle: 70 },
  branches: {
    A: { changes: { cone: { angle: 120 } } },
    B: {
      modifiers: [
        { stat: 'range', op: 'add', value: 1.5 },
        { stat: 'damage', op: 'increased', value: 1 },
      ],
      changes: { cone: { angle: 30 } },
    },
  },
  visual: 'tower/crowned_salamander',
});
