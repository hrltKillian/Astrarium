import { defineEnemy } from '@/sim/definitions';

/**
 * Ink Shepherd (boss, GDD §4.8), provisional until its full design (P7): it calls herds of
 * Prowlers, then swarms, then hurries and mends as it weakens.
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
    { below: 0.66, traits: [{ type: 'spawner', enemy: 'ink_swarm', every: 8, count: 1 }] },
    {
      below: 0.33,
      traits: [
        { type: 'modifiers', modifiers: [{ stat: 'speed', op: 'increased', value: 0.6 }] },
        { type: 'regen', perSecond: 6 },
      ],
    },
  ],
  visual: 'enemy/ink_shepherd',
});
