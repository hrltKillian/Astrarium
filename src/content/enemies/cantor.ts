import { defineEnemy } from '@/sim/definitions';

/** Cantor (walker, GDD §4.8): its chant heals and shields the Hollow around it. */
export default defineEnemy({
  id: 'cantor',
  archetype: 'walker',
  hp: 55,
  speed: 0.9,
  armor: 1,
  radius: 0.35,
  leakDamage: 2,
  reward: 7,
  traits: [
    {
      type: 'aura',
      radius: 1.6,
      healPerSecond: 3,
      modifiers: [{ stat: 'armor', op: 'add', value: 2 }],
    },
  ],
  visual: 'enemy/cantor',
});
