import { defineTower } from '@/sim/definitions';

/** Thunderbird (shooter, GDD §4.5): quick homing birds of lightning, often critical. */
export default defineTower({
  id: 'thunderbird',
  archetype: 'shooter',
  school: 'tempest',
  cost: 75,
  range: 2.8,
  cooldown: 0.45,
  onHit: [{ type: 'damage', amount: 4 }],
  crit: { chance: 0.25, multiplier: 2 },
  projectile: {
    motion: 'homing',
    aim: 'current',
    speed: 7,
    persistence: 0,
    radius: 0.15,
    visual: 'projectile/starBolt',
  },
  visual: 'tower/thunderbird',
});
