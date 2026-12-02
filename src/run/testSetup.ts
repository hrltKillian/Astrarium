import { AVATAR, QUIET_SETUP } from '@/sim/testSetup';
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
  sanctuaries: [
    {
      ...QUIET_SETUP.sanctuary,
      dormant: {
        ley_line: [[[2, 2]], [[3, 3]]],
        nebula: [[[1, 0]]],
      },
    },
  ],
  families: ['runner', 'glider'],
  boss: 'dummy',
  affixes: ['tough', 'swift'],
  blackStars: 1,
  pace: { firstWave: 6, perWave: 3, perRow: 2 },
});

export const TEST_RUN_SETUP: RunSetup = {
  acts: [TEST_ACT, { ...TEST_ACT, id: 'second' }],
  characters: [
    {
      id: 'tester',
      avatar: AVATAR,
      grimoire: { towers: { shooter: 2 }, spells: [], relics: [], curses: [] },
      unlock: 'start',
    },
  ],
  coreHp: 20,
  glimmer: { start: 100, reflux: 0.5 },
  loot: {
    towers: { shooter: 'common', harp: 'rare', mortar: 'epic', ray: 'legendary' },
    spells: { blast: 'common' },
    relics: { charm: 'rare', crown: 'legendary' },
  },
  crypt: [
    { id: 'seal', effects: [{ type: 'reliquary', rarity: 'rare' }] },
    { id: 'forbidden', effects: [{ type: 'reliquary', rarity: 'epic' }, { type: 'curse' }] },
  ],
  altar: [
    { id: 'mend', effects: [{ type: 'heal', amount: 10 }] },
    { id: 'meditate', effects: [{ type: 'rankUp' }] },
  ],
  events: [
    {
      id: 'well',
      choices: [
        { id: 'drink', cost: 10, effects: [{ type: 'starshards', amount: 30 }] },
        { id: 'leave', effects: [] },
      ],
    },
  ],
  curses: ['hex', 'jinx'],
  corruption: [
    { at: 25, enemyHp: 0.5, reliquaryRise: 1 },
    { at: 50, affixedCombats: true, blackStars: true },
    { at: 75, eclipse: 1 },
    { at: 100, divine: true },
  ],
  omenRange: 2,
  stardust: { combat: 2, elite: 6, boss: 20, victory: 10 },
  fortune: { max: 100, commonFind: 5, reroll: 30 },
  prices: {
    reliquary: 50,
    item: { common: 10, rare: 20, epic: 30, legendary: 40, divine: 50 },
    cleanse: 25,
    vial: 15,
  },
  vials: { ids: ['tonic'], slots: 2 },
  reliquaries: { pity: 8, duplicateStarshards: 25 },
  rewards: {
    combat: [10, 20],
    elite: 30,
    boss: 80,
    blackStar: 90,
    eliteCorruption: 5,
    combatReliquary: 0.5,
    reliquaries: { combat: 'common', elite: 'rare', boss: 'legendary', blackStar: 'legendary' },
  },
};
