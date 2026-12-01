import { defineEnemy } from '@/sim/definitions';

/** Breaker (walker, GDD §4.8): every few seconds it silences the nearest tower. */
export default defineEnemy({
  id: 'breaker',
  archetype: 'walker',
  hp: 75,
  speed: 1,
  armor: 2,
  radius: 0.4,
  leakDamage: 2,
  reward: 8,
  traits: [{ type: 'saboteur', radius: 1.6, every: 4, disable: 2 }],
  visual: 'enemy/breaker',
});
