import { defineEnemy } from '@/sim/definitions';

/** Ink Swarm (swarm, GDD §4.8): a cloud of small, quick motes that come together. */
export default defineEnemy({
  id: 'ink_swarm',
  archetype: 'swarm',
  hp: 8,
  speed: 1.5,
  armor: 0,
  radius: 0.18,
  leakDamage: 1,
  reward: 1,
  swarm: { size: 6, spread: 0.35 },
  visual: 'enemy/ink_swarm',
});
