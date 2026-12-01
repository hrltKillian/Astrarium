import { defineEnemy, type CombatSetup } from './definitions';

/** Small, fast combat used by the simulation tests (one-second countdowns, a 4-tile path). */
const runner = defineEnemy({
  id: 'runner',
  archetype: 'walker',
  hp: 10,
  speed: 2,
  armor: 0,
  radius: 0.3,
  leakDamage: 2,
  reward: 3,
  visual: 'test',
});

const glider = defineEnemy({ ...runner, id: 'glider', archetype: 'flyer' });

export const TEST_SETUP: CombatSetup = {
  sanctuary: {
    id: 'test',
    path: [
      [0, 0],
      [4, 0],
      [4, 4],
    ],
  },
  enemies: { runner, glider },
  waves: [
    { groups: [{ enemy: 'runner', count: 2, every: 0.5, delay: 0 }] },
    { groups: [{ enemy: 'glider', count: 1, every: 1, delay: 0 }] },
  ],
  rules: {
    startingGlimmer: 100,
    coreHp: 20,
    waveBonus: { base: 10, perWave: 2 },
    earlyCallPerSecond: 3,
    firstCountdown: 1,
    betweenWaves: 1,
  },
};
