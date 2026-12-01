import { defineEnemy } from '@/sim/definitions';

/** Ink Mother (walker, GDD §4.8): a swollen elite of ink that keeps bringing forth swarms. */
export default defineEnemy({
  id: 'ink_mother',
  archetype: 'walker',
  hp: 280,
  speed: 0.55,
  armor: 3,
  radius: 0.6,
  leakDamage: 4,
  reward: 25,
  traits: [{ type: 'spawner', enemy: 'ink_swarm', every: 6, count: 1 }],
  visual: 'enemy/ink_mother',
});
