import { defineTower } from '@/sim/definitions';

/** Crowned Salamander (cone, GDD §4.5): a short-range breath of fire. */
export default defineTower({
  id: 'crowned_salamander',
  archetype: 'cone',
  school: 'pyre',
  cost: 85,
  range: 1.8,
  cooldown: 1.1,
  onHit: [
    { type: 'damage', amount: 6 },
    { type: 'applyStatus', status: 'burn' },
  ],
  cone: { angle: 70 },
  visual: 'tower/crowned_salamander',
});
