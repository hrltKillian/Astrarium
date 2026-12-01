import { defineAct, type RunSetup } from './definitions';

/** A small act and Night for the run tests: seven rows, a test boss, a gentle pace. */
export const TEST_ACT = defineAct({
  id: 'test',
  rows: 7,
  width: [2, 3],
  kinds: [
    { kind: 'combat', weight: 5 },
    { kind: 'elite', weight: 2, fromRow: 2 },
    { kind: 'omen', weight: 2 },
  ],
  restKinds: ['altar', 'merchant'],
  influences: ['ley_line', 'nebula'],
  families: ['runner', 'glider'],
  boss: 'dummy',
  affixes: ['tough'],
  pace: { firstWave: 6, perWave: 3, perRow: 2 },
});

export const TEST_RUN_SETUP: RunSetup = {
  acts: [TEST_ACT, { ...TEST_ACT, id: 'second' }],
  grimoire: { towers: { shooter: 2 }, spells: [], relics: [] },
  coreHp: 20,
  loot: {
    towers: { shooter: 'common', harp: 'rare', mortar: 'epic', ray: 'legendary' },
    spells: { blast: 'common' },
    relics: { charm: 'rare', crown: 'legendary' },
  },
  reliquaries: { pity: 8, duplicateStarshards: 25 },
  rewards: { combat: [15, 25], elite: 40, boss: 100, eliteCorruption: 10, combatReliquary: 0.35 },
};
