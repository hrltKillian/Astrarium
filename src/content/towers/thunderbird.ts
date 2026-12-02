import type { Rarity } from '@/run/definitions';
import { defineTower, type ProjectileDef } from '@/sim/definitions';

/**
 * Thunderbird (shooter, GDD §4.5): quick homing birds of lightning, often critical.
 * Branch A, Storm Flock: three birds at a time. Branch B, Leaping Bolt: each bird leaps on twice.
 */
const bird: ProjectileDef = {
  motion: 'homing',
  aim: 'current',
  speed: 7,
  persistence: 0,
  radius: 0.15,
  visual: 'projectile/starBolt',
};

/** How rare it is in the reliquaries (GDD §6). */
export const rarity: Rarity = 'rare';

export default defineTower({
  id: 'thunderbird',
  archetype: 'shooter',
  school: 'tempest',
  cost: 75,
  range: 2.8,
  cooldown: 0.45,
  onHit: [{ type: 'damage', amount: 4 }],
  crit: { chance: 0.25, multiplier: 2 },
  projectile: bird,
  branches: {
    A: { changes: { projectile: { ...bird, volley: { count: 3, spread: 40 } } } },
    B: { changes: { projectile: { ...bird, bounce: { count: 2, range: 2 } } } },
  },
  visual: 'tower/thunderbird',
});
