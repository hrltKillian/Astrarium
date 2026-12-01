import { defineTower } from '@/sim/definitions';

/** Votive Rod (chain): lightning that leaps from one Hollow to the next, weaker at each leap. */
export default defineTower({
  id: 'votive_rod',
  archetype: 'chain',
  school: 'tempest',
  cost: 80,
  range: 2.5,
  cooldown: 1.4,
  onHit: [
    { type: 'damage', amount: 14 },
    { type: 'applyStatus', status: 'electrified' },
  ],
  chain: { jumps: 3, jumpRange: 1.6, falloff: 0.75 },
  visual: 'tower/votive_rod',
});
