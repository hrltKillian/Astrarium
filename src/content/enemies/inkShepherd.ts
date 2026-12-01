import { defineEnemy } from '@/sim/definitions';

/**
 * Ink Shepherd (boss, GDD §4.8): it calls herds of Prowlers; below two thirds of its life it
 * tears open a second breach and calls swarms through it; below a third it blots out the
 * sanctuary around the towers nearest to it, turning their ground into ink, and hurries.
 */
export default defineEnemy({
  id: 'ink_shepherd',
  archetype: 'boss',
  hp: 900,
  speed: 0.35,
  armor: 4,
  radius: 0.6,
  leakDamage: 15,
  reward: 100,
  traits: [{ type: 'spawner', enemy: 'prowler', every: 6, count: 3 }],
  phases: [
    { below: 0.66, traits: [{ type: 'openBreach', enemy: 'ink_swarm', every: 7, count: 1 }] },
    {
      below: 0.33,
      traits: [
        { type: 'inkErase', every: 9, radius: 0 },
        { type: 'modifiers', modifiers: [{ stat: 'speed', op: 'increased', value: 0.4 }] },
      ],
    },
  ],
  visual: 'enemy/ink_shepherd',
});
