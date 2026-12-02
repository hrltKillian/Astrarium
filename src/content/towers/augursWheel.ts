import { defineTower } from '@/sim/definitions';

/**
 * Wheel of Augurs (GDD §7.2, Aléa's own tower): a shooter whose school turns at every wave,
 * drawn among the schools of the Grimoire, its hits burning, chilling or electrifying with it.
 */
/** No reliquary holds it: it is Aléa's own tower (GDD §7). */
export const rarity = null;

export default defineTower({
  id: 'augurs_wheel',
  archetype: 'shooter',
  school: 'tempest',
  cost: 75,
  range: 3,
  cooldown: 1,
  onHit: [{ type: 'damage', amount: 10 }],
  turns: [
    {
      school: 'pyre',
      onHit: [
        { type: 'damage', amount: 10 },
        { type: 'applyStatus', status: 'burn' },
      ],
    },
    {
      school: 'rime',
      onHit: [
        { type: 'damage', amount: 8 },
        { type: 'applyStatus', status: 'slow' },
      ],
    },
    {
      school: 'tempest',
      onHit: [
        { type: 'damage', amount: 10 },
        { type: 'applyStatus', status: 'electrified' },
      ],
    },
  ],
  projectile: {
    motion: 'homing',
    aim: 'current',
    speed: 9,
    persistence: 0,
    radius: 0.14,
    visual: 'projectile/orb',
  },
  visual: 'tower/augurs_wheel',
});
