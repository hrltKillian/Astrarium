import { defineTower } from '@/sim/definitions';

/** Penitent Lantern (shooter, GDD §4.9): straight embers aimed ahead, which set the Hollow burning. */
export default defineTower({
  id: 'penitent_lantern',
  archetype: 'shooter',
  school: 'pyre',
  cost: 60,
  range: 2.5,
  cooldown: 0.9,
  onHit: [
    { type: 'damage', amount: 8 },
    { type: 'applyStatus', status: 'burn', magnitude: 4, duration: 2 },
  ],
  projectile: {
    motion: 'straight',
    aim: 'lead',
    speed: 9,
    persistence: 0,
    radius: 0.15,
    visual: 'projectile/ember',
  },
  visual: 'tower/penitent_lantern',
});
