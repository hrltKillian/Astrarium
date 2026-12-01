import type { RunSetup } from '@/run/definitions';
import act1 from './acts/act1';
import { ACT1_COMBAT } from './combat';
import { EVENTS } from './events';
import { LOOT } from './loot';
import { CURSES } from './registry';

/**
 * The demo's Night (GDD §15, P3): act 1 only, with a provisional starting Grimoire until the
 * Astromancers arrive (P4).
 */
export const RUN_SETUP: RunSetup = {
  acts: [act1],
  grimoire: {
    towers: { penitent_lantern: 1, frost_vigil: 1, votive_rod: 1 },
    spells: ['star_rain'],
    relics: [],
    curses: [],
  },
  coreHp: 30,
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
  prices: {
    reliquary: 75,
    item: { common: 40, rare: 60, epic: 90, legendary: 140, divine: 200 },
    cleanse: 50,
  },
  reliquaries: { pity: 8, duplicateStarshards: 25 },
  rewards: { combat: [15, 25], elite: 40, boss: 100, eliteCorruption: 10, combatReliquary: 0.35 },
};
