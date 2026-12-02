import type { Rarity } from '@/run/definitions';
import { defineTower, type ProjectileDef } from '@/sim/definitions';

/**
 * Comet Maker (artillery, GDD §4.5): a slow, far-reaching lob that falls like a comet and sets
 * the ground ablaze. Branch A, Great Comet: a wider blast. Branch B, Meteor Shower: three
 * smaller comets at once.
 */
const comet: ProjectileDef = {
  motion: 'lob',
  aim: 'lead',
  speed: 5,
  persistence: 0,
  radius: 0.28,
  explosion: 1.2,
  visual: 'projectile/orb',
};

/** How rare it is in the reliquaries (GDD §6). */
export const rarity: Rarity = 'epic';

export default defineTower({
  id: 'comet_maker',
  archetype: 'artillery',
  school: 'pyre',
  cost: 130,
  range: 6,
  cooldown: 3.2,
  onHit: [
    { type: 'damage', amount: 45 },
    { type: 'applyStatus', status: 'burn', stacks: 2 },
  ],
  projectile: comet,
  branches: {
    A: { changes: { projectile: { ...comet, explosion: 1.8 } } },
    B: { changes: { projectile: { ...comet, explosion: 0.8, volley: { count: 3, spread: 24 } } } },
  },
  visual: 'tower/comet_maker',
});
