import { defineEnemy } from '@/sim/definitions';

/** Ink Crow (flyer): ignores the path and flies straight to the Star Core. */
export default defineEnemy({
  id: 'ink_crow',
  archetype: 'flyer',
  hp: 20,
  speed: 1.6,
  armor: 0,
  radius: 0.25,
  leakDamage: 1,
  reward: 5,
  visual: 'enemy/ink_crow',
});
