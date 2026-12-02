import type { Rarity } from '@/run/definitions';
import { defineTower, type ProjectileDef } from '@/sim/definitions';

/**
 * Frost Vigil (shooter, GDD §4.5): starting rime tower, its shards slow until they freeze.
 * Branch A, Hoarfrost: shards that burst and chill all around. Branch B, Shiver: a fan of three.
 */
const shard: ProjectileDef = {
  motion: 'straight',
  aim: 'lead',
  speed: 8,
  persistence: 0,
  radius: 0.12,
  visual: 'projectile/starBolt',
};

/** How rare it is in the reliquaries (GDD §6). */
export const rarity: Rarity = 'common';

export default defineTower({
  id: 'frost_vigil',
  archetype: 'shooter',
  school: 'rime',
  cost: 55,
  range: 2.6,
  cooldown: 0.8,
  onHit: [
    { type: 'damage', amount: 3 },
    { type: 'applyStatus', status: 'slow' },
  ],
  projectile: shard,
  branches: {
    A: { changes: { projectile: { ...shard, explosion: 0.8 } } },
    B: { changes: { projectile: { ...shard, volley: { count: 3, spread: 25 } } } },
  },
  visual: 'tower/frost_vigil',
});
