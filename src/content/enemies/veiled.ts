import { defineEnemy } from '@/sim/definitions';

/** Veiled (walker, GDD §4.8): hidden from the towers unless one, or the avatar, stands close. */
export default defineEnemy({
  id: 'veiled',
  archetype: 'walker',
  hp: 32,
  speed: 1.25,
  armor: 0,
  radius: 0.3,
  leakDamage: 1,
  reward: 5,
  traits: [{ type: 'invisible', revealRadius: 1.6 }],
  visual: 'enemy/veiled',
});
