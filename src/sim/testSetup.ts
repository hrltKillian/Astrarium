import { defineEnemy, defineTower, type CombatSetup } from './definitions';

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

/** Standing target for tower tests. */
export const DUMMY = defineEnemy({ ...runner, id: 'dummy', speed: 0, hp: 40 });

export const SHOOTER = defineTower({
  id: 'shooter',
  archetype: 'shooter',
  school: 'pyre',
  cost: 50,
  range: 3,
  cooldown: 1,
  onHit: [{ type: 'damage', amount: 4 }],
  projectile: {
    motion: 'straight',
    aim: 'current',
    speed: 10,
    persistence: 0,
    radius: 0.1,
    visual: 'test',
  },
  visual: 'test',
});

export const TEST_SETUP: CombatSetup = {
  sanctuary: {
    id: 'test',
    path: [
      [0, 0],
      [4, 0],
      [4, 4],
    ],
  },
  towers: { shooter: SHOOTER },
  enemies: { runner, glider, dummy: DUMMY },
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

/** Same combat without waves for a long while: tests place their own enemies. */
export const QUIET_SETUP: CombatSetup = {
  ...TEST_SETUP,
  rules: { ...TEST_SETUP.rules, firstCountdown: 1000 },
};
