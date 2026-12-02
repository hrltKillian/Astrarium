import { defineEnemy } from '@/sim/definitions';

/**
 * Carrier (walker, GDD §4.8): flees fast with a reliquary on its back; slain, it leaves a vial
 * when one can be carried, or else the reliquary to the Night.
 */
export default defineEnemy({
  id: 'carrier',
  archetype: 'walker',
  hp: 26,
  speed: 1.9,
  armor: 0,
  radius: 0.3,
  leakDamage: 1,
  reward: 8,
  traits: [{ type: 'carrier', rarity: 'common' }],
  visual: 'enemy/carrier',
});
