import { defineTower } from '@/sim/definitions';

/** Frost Vigil (shooter, GDD §4.5): starting rime tower, its shards slow until they freeze. */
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
  projectile: {
    motion: 'straight',
    aim: 'lead',
    speed: 8,
    persistence: 0,
    radius: 0.12,
    visual: 'projectile/starBolt',
  },
  visual: 'tower/frost_vigil',
});
