import type { Rarity } from '@/run/definitions';
import { defineTower, type ProjectileDef } from '@/sim/definitions';

/**
 * Penitent Lantern (shooter, GDD §4.9): straight embers aimed ahead, which set the Hollow
 * burning. Level 3: they burst into sparks. Branch A, Sacred Pyre: lobbed fireballs leaving
 * pools of fire. Branch B, Monstrance: very fast piercing lances of light.
 */
const ember: ProjectileDef = {
  motion: 'straight',
  aim: 'lead',
  speed: 9,
  persistence: 0,
  radius: 0.15,
  visual: 'projectile/ember',
};

/** How rare it is in the reliquaries (GDD §6). */
export const rarity: Rarity = 'common';

export default defineTower({
  id: 'penitent_lantern',
  archetype: 'shooter',
  school: 'pyre',
  cost: 60,
  range: 2.5,
  cooldown: 0.9,
  onHit: [
    { type: 'damage', amount: 8 },
    { type: 'applyStatus', status: 'burn' },
  ],
  projectile: ember,
  levels: [{}, { changes: { projectile: { ...ember, explosion: 0.4 } } }],
  branches: {
    A: {
      changes: {
        archetype: 'artillery',
        cooldown: 1.6,
        onHit: [
          { type: 'damage', amount: 14 },
          { type: 'applyStatus', status: 'burn' },
        ],
        projectile: {
          ...ember,
          motion: 'lob',
          speed: 5,
          explosion: 1,
          zone: {
            radius: 0.8,
            duration: 2.5,
            every: 0.5,
            actions: [{ type: 'applyStatus', status: 'burn' }],
          },
          visual: 'projectile/orb',
        },
      },
    },
    B: {
      modifiers: [{ stat: 'range', op: 'add', value: 1 }],
      changes: {
        projectile: {
          ...ember,
          aim: 'current',
          speed: 16,
          persistence: 2,
          pierce: 4,
          visual: 'projectile/lance',
        },
      },
    },
  },
  visual: 'tower/penitent_lantern',
});
