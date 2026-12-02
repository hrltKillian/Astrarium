import type { Rarity } from '@/run/definitions';
import { defineTower, type ProjectileDef } from '@/sim/definitions';

/**
 * Tempest Bow (shooter, GDD §4.5): a marksman's bow of the Captive Thunder, far-reaching and
 * slow, its arrows often striking true. Branch A, Longbow: reaches further still. Branch B,
 * Thunder Arrow: pierces a line of Hollow.
 */
const arrow: ProjectileDef = {
  motion: 'straight',
  aim: 'lead',
  speed: 16,
  persistence: 1,
  radius: 0.12,
  visual: 'projectile/lance',
};

/** How rare it is in the reliquaries (GDD §6). */
export const rarity: Rarity = 'rare';

export default defineTower({
  id: 'tempest_bow',
  archetype: 'shooter',
  school: 'tempest',
  cost: 115,
  range: 5.5,
  cooldown: 2,
  onHit: [{ type: 'damage', amount: 40 }],
  crit: { chance: 0.3, multiplier: 3 },
  projectile: arrow,
  branches: {
    A: { modifiers: [{ stat: 'range', op: 'add', value: 1.5 }] },
    B: { changes: { projectile: { ...arrow, pierce: 3, persistence: 3 } } },
  },
  visual: 'tower/tempest_bow',
});
