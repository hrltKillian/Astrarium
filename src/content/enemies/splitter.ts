import { defineEnemy } from '@/sim/definitions';

/** Splitter (walker, GDD §4.8): splits into two Prowlers when it dies. */
export default defineEnemy({
  id: 'splitter',
  archetype: 'walker',
  hp: 45,
  speed: 1,
  armor: 1,
  radius: 0.35,
  leakDamage: 2,
  reward: 6,
  traits: [{ type: 'split', into: 'prowler', count: 2 }],
  visual: 'enemy/splitter',
});
