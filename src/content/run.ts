import type { CombatContent } from '@/run/combatSetup';
import type { RunSetup } from '@/run/definitions';
import act1 from './acts/act1';
import { ACT1_COMBAT } from './combat';
import { EVENTS } from './events';
import { INFLUENCES } from './influences';
import { LOOT } from './loot';
import { CHARACTERS, CURSES, RELICS } from './registry';
import { RITES } from './rites';
import { VIALS_BY_ID } from './vials';

/**
 * The demo's Night (GDD §15, P3): act 1 only, with a provisional starting Grimoire until the
 * Astromancers arrive (P4).
 */
export const RUN_SETUP: RunSetup = {
  acts: [act1],
  characters: CHARACTERS,

  coreHp: ACT1_COMBAT.rules.coreHp,
  glimmer: { start: ACT1_COMBAT.rules.startingGlimmer, reflux: 0.5 },
  loot: LOOT,
  crypt: [
    { id: 'seal', effects: [{ type: 'reliquary', rarity: 'rare' }] },
    {
      id: 'forbidden',
      effects: [
        { type: 'reliquary', rarity: 'epic' },
        { type: 'curse' },
        { type: 'corruption', amount: 15 },
      ],
    },
  ],
  altar: [
    { id: 'mend', effects: [{ type: 'heal', amount: 10 }] },
    {
      id: 'purify',
      effects: [{ type: 'corruption', amount: -15 }, { type: 'cleanse' }],
    },
    { id: 'meditate', effects: [{ type: 'rankUp' }] },
  ],
  events: EVENTS,
  curses: Object.keys(CURSES),
  corruption: [
    { at: 25, enemyHp: 0.1, reliquaryRise: 0.15 },
    { at: 50, affixedCombats: true, blackStars: true },
    { at: 75, eclipse: 0.35, reliquaryRise: 0.15 },
    { at: 100, enemyHp: 0.25, divine: true },
  ],
  omenRange: 2,
  stardust: { combat: 5, elite: 15, boss: 50, victory: 30 },
  fortune: { max: 100, commonFind: 5, reroll: 30 },
  prices: {
    reliquary: 75,
    item: { common: 40, rare: 60, epic: 90, legendary: 140, divine: 200 },
    cleanse: 50,
    vial: 30,
  },
  vials: { ids: Object.keys(VIALS_BY_ID), slots: 3 },
  reliquaries: { pity: 8, duplicateStarshards: 25 },
  rewards: {
    combat: [15, 25],
    elite: 40,
    boss: 100,
    blackStar: 120,
    eliteCorruption: 10,
    combatReliquary: 0.35,
    reliquaries: { combat: 'common', elite: 'rare', boss: 'legendary', blackStar: 'legendary' },
  },
};

/** What each combat of the Night is made of (GDD §5): the act's content, worn relics, terrain, Rites. */
export const RUN_COMBAT: CombatContent = {
  base: ACT1_COMBAT,
  relics: { ...RELICS, ...CURSES },
  influences: INFLUENCES,
  rites: RITES,
  vials: VIALS_BY_ID,
};
