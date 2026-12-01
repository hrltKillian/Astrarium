import { defineTower } from '@/sim/definitions';

/** Censer (artillery, GDD §4.5): lobbed embers that leave pools of fire on the path. */
export default defineTower({
  id: 'censer',
  archetype: 'artillery',
  school: 'pyre',
  cost: 95,
  range: 3.5,
  cooldown: 2.4,
  onHit: [{ type: 'damage', amount: 10 }],
  projectile: {
    motion: 'lob',
    aim: 'lead',
    speed: 4,
    persistence: 0,
    radius: 0.2,
    explosion: 0.9,
    zone: {
      radius: 0.8,
      duration: 3,
      every: 0.5,
      actions: [{ type: 'applyStatus', status: 'burn' }],
    },
    visual: 'projectile/orb',
  },
  visual: 'tower/censer',
});
