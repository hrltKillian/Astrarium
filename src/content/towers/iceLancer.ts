import { defineTower } from '@/sim/definitions';

/** Ice Lancer (shooter, GDD §4.5): fast lances that pierce several enemies in a line. */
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
  projectile: {
    motion: 'straight',
    aim: 'current',
    speed: 12,
    persistence: 1.5,
    radius: 0.12,
    pierce: 3,
    visual: 'projectile/lance',
  },
  visual: 'tower/ice_lancer',
});
