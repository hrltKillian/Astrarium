import type { Rarity } from '@/run/definitions';
import { defineTower, type ProjectileDef, type ZoneDef } from '@/sim/definitions';

/**
 * Censer (artillery, GDD §4.5): lobbed embers that leave pools of fire on the path.
 * Branch A, Heavy Incense: wider pools that last. Branch B, Swinging Censer: quicker, smaller.
 */
const pool: ZoneDef = {
  radius: 0.8,
  duration: 3,
  every: 0.5,
  actions: [{ type: 'applyStatus', status: 'burn' }],
};

const incense: ProjectileDef = {
  motion: 'lob',
  aim: 'lead',
  speed: 4,
  persistence: 0,
  radius: 0.2,
  explosion: 0.9,
  zone: pool,
  visual: 'projectile/orb',
};

/** How rare it is in the reliquaries (GDD §6). */
export const rarity: Rarity = 'epic';

export default defineTower({
  id: 'censer',
  archetype: 'artillery',
  school: 'pyre',
  cost: 95,
  range: 3.5,
  cooldown: 2.4,
  onHit: [{ type: 'damage', amount: 10 }],
  projectile: incense,
  branches: {
    A: {
      changes: {
        projectile: {
          ...incense,
          zone: { ...pool, radius: 1.2, duration: 5 },
        },
      },
    },
    B: { changes: { cooldown: 1.2, projectile: { ...incense, explosion: 0.6 } } },
  },
  visual: 'tower/censer',
});
