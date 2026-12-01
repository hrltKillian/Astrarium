import { defineEnemy } from '@/sim/definitions';

/** Snuffer (walker, GDD §4.8): its breath strips the towers around it of what others lend them, and cuts the constellation lines. */
export default defineEnemy({
  id: 'snuffer',
  archetype: 'walker',
  hp: 58,
  speed: 1,
  armor: 1,
  radius: 0.35,
  leakDamage: 2,
  reward: 8,
  traits: [{ type: 'dispel', radius: 2, every: 5, duration: 3 }],
  visual: 'enemy/snuffer',
});
