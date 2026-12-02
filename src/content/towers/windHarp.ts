import type { Rarity } from '@/run/definitions';
import { defineTower } from '@/sim/definitions';

/**
 * Wind Harp (support, GDD §4.5): quickens the towers around it, a little more at each level.
 * Branch A, Storm Harp: much quicker. Branch B, Far Harp: reaches further and lends range too.
 */
const quicken = (value: number) => [{ stat: 'attackSpeed', op: 'increased', value }] as const;

/** How rare it is in the reliquaries (GDD §6). */
export const rarity: Rarity = 'rare';

export default defineTower({
  id: 'wind_harp',
  archetype: 'support',
  school: 'tempest',
  cost: 90,
  range: 1.5,
  buffs: quicken(0.25),
  levels: [{ changes: { buffs: quicken(0.3) } }, { changes: { buffs: quicken(0.35) } }],
  branches: {
    A: { changes: { buffs: quicken(0.5) } },
    B: {
      modifiers: [{ stat: 'range', op: 'add', value: 1 }],
      changes: {
        buffs: [...quicken(0.3), { stat: 'range', op: 'increased', value: 0.15 }],
      },
    },
  },
  visual: 'tower/wind_harp',
});
