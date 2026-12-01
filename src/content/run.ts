import type { RunSetup } from '@/run/definitions';
import act1 from './acts/act1';
import { LOOT } from './loot';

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
  },
  coreHp: 30,
  loot: LOOT,
  reliquaries: { pity: 8, duplicateStarshards: 25 },
  rewards: { combat: [15, 25], elite: 40, boss: 100, eliteCorruption: 10, combatReliquary: 0.35 },
};
