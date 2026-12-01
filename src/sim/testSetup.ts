import {
  defineAvatar,
  defineEnemy,
  defineReaction,
  defineSpell,
  defineStatus,
  defineTower,
  type CombatSetup,
} from './definitions';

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

/** Support that quickens its neighbours by a quarter. */
export const HARP = defineTower({
  id: 'harp',
  archetype: 'support',
  school: 'tempest',
  cost: 10,
  range: 1.5,
  buffs: [{ stat: 'attackSpeed', op: 'increased', value: 0.25 }],
  visual: 'test',
});

/** Slow, short-sighted avatar: it only fights when a test brings enemies to it. */
export const AVATAR = defineAvatar({
  id: 'avatar',
  speed: 3,
  range: 1,
  cooldown: 1,
  onHit: [{ type: 'damage', amount: 2 }],
  projectile: SHOOTER.projectile,
  visual: 'test',
});

export const BLAST = defineSpell({
  id: 'blast',
  cost: 30,
  cooldown: 2,
  radius: 1,
  actions: [{ type: 'damage', amount: 25 }],
});

/** Test statuses: a stacking burn, a chill that turns to ice, and a spark that leaps. */
const TEST_STATUSES = [
  defineStatus({ id: 'scorch', school: 'pyre', duration: 2, maxStacks: 3, damagePerSecond: 4 }),
  defineStatus({
    id: 'chill',
    school: 'rime',
    duration: 2,
    maxStacks: 2,
    modifiers: [{ stat: 'speed', op: 'increased', value: -0.25 }],
    becomes: 'ice',
  }),
  defineStatus({
    id: 'ice',
    school: 'rime',
    duration: 1,
    maxStacks: 1,
    modifiers: [
      { stat: 'speed', op: 'override', value: 0 },
      { stat: 'damageTaken', op: 'increased', value: 0.5 },
    ],
  }),
  defineStatus({
    id: 'spark',
    school: 'tempest',
    duration: 3,
    maxStacks: 1,
    discharge: { range: 2, share: 0.5 },
  }),
];

const TEST_REACTIONS = [
  defineReaction({
    id: 'shock',
    requires: ['scorch', 'ice'],
    consumes: ['ice'],
    actions: [{ type: 'damage', amount: 10 }],
  }),
  defineReaction({
    id: 'shatter',
    requires: ['ice', 'spark'],
    consumes: ['ice', 'spark'],
    radius: 1.5,
    actions: [{ type: 'damage', amount: 6 }],
  }),
];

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
  avatar: AVATAR,
  spells: [BLAST],
  statuses: Object.fromEntries(TEST_STATUSES.map((status) => [status.id, status])),
  reactions: TEST_REACTIONS,
  resonances: [],
  affixes: {},
  rules: {
    startingGlimmer: 100,
    coreHp: 20,
    waveBonus: { base: 10, perWave: 2 },
    earlyCallPerSecond: 3,
    firstCountdown: 1,
    betweenWaves: 1,
    mana: { max: 50, start: 40, perSecond: 6, perKill: 5 },
    progression: {
      levelCosts: [0.5, 1],
      levels: [
        { modifiers: [{ stat: 'damage', op: 'increased', value: 1 }] },
        { modifiers: [{ stat: 'range', op: 'add', value: 1 }] },
      ],
      branchCost: 2,
      refund: 0.5,
      copySurcharge: 0.2,
      ranks: {
        2: [{ stat: 'damage', op: 'increased', value: 0.5 }],
        3: [{ stat: 'damage', op: 'increased', value: 1 }],
      },
    },
  },
};

/** Same combat without waves for a long while: tests place their own enemies. */
export const QUIET_SETUP: CombatSetup = {
  ...TEST_SETUP,
  rules: { ...TEST_SETUP.rules, firstCountdown: 1000 },
};
