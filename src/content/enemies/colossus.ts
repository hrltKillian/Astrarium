import { defineEnemy } from '@/sim/definitions';

/** Colossus (walker): slow, with many hit points and armour. */
export default defineEnemy({
  id: 'colossus',
  archetype: 'walker',
  hp: 160,
  speed: 0.6,
  armor: 3,
  radius: 0.45,
  leakDamage: 3,
  reward: 15,
  visual: 'enemy/colossus',
});
