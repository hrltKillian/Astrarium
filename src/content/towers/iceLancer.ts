import type { Rarity } from '@/run/definitions';
import { defineTower, type ProjectileDef } from '@/sim/definitions';

/**
 * Ice Lancer (shooter, GDD §4.5): fast lances that pierce several enemies in a line.
 * Branch A, Northern Lance: longer lances that chill twice. Branch B, Shattering Lance: the
 * lance bursts into shards on its first hit (GDD §4.4).
 */
const lance: ProjectileDef = {
  motion: 'straight',
  aim: 'current',
  speed: 12,
  persistence: 1.5,
  radius: 0.12,
  pierce: 3,
  visual: 'projectile/lance',
};

/** How rare it is in the reliquaries (GDD §6). */
export const rarity: Rarity = 'rare';

export default defineTower({
  id: 'ice_lancer',
  archetype: 'shooter',
  school: 'rime',
  cost: 80,
  range: 3.2,
  cooldown: 1.4,
  onHit: [
    { type: 'damage', amount: 9 },
    { type: 'applyStatus', status: 'slow' },
  ],
  projectile: lance,
  branches: {
    A: {
      changes: {
        onHit: [
          { type: 'damage', amount: 9 },
          { type: 'applyStatus', status: 'slow', stacks: 2 },
        ],
        projectile: { ...lance, pierce: 6, persistence: 3 },
      },
    },
    B: {
      changes: {
        projectile: { ...lance, split: { count: 3, spread: 40, share: 0.5, reach: 2 } },
      },
    },
  },
  visual: 'tower/ice_lancer',
});
