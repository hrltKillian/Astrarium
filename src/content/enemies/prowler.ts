import { defineEnemy } from '@/sim/definitions';

/** Prowler (walker, GDD §4.8): the basic Hollow. */
export default defineEnemy({
  id: 'prowler',
  archetype: 'walker',
  hp: 30,
  speed: 1.2,
  armor: 0,
  radius: 0.3,
  leakDamage: 1,
  reward: 4,
  visual: 'enemy/prowler',
});
