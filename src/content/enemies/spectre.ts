import { defineEnemy } from '@/sim/definitions';

/** Spectre (walker, GDD §4.8): now and then it fades out of reach of every blow. */
export default defineEnemy({
  id: 'spectre',
  archetype: 'walker',
  hp: 42,
  speed: 1.1,
  armor: 0,
  radius: 0.3,
  leakDamage: 1,
  reward: 6,
  traits: [{ type: 'phase', every: 4, duration: 1.2 }],
  visual: 'enemy/spectre',
});
