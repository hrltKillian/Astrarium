import type { LootTable } from '@/run/definitions';
import { TOWER_RARITIES } from './registry';

/**
 * What the act 1 reliquaries may hold, and how rare each item is (GDD §6). Each tower names
 * its own rarity in its file (the Astromancers' own towers name none: no reliquary holds
 * them); spells and relics are listed here. The starting towers are common.
 */
export const LOOT: LootTable = {
  towers: TOWER_RARITIES,
  spells: {
    star_rain: 'common',
    frost_nova: 'rare',
    targeted_bolt: 'rare',
    seal_line: 'common',
    star_recall: 'rare',
    blessing: 'rare',
    glimmer_tide: 'epic',
    comet: 'legendary',
  },
  relics: {
    hollow_tooth: 'common',
    knell_bell: 'rare',
    cartographer_eye: 'rare',
    inverted_hourglass: 'epic',
    stubborn_embers: 'epic',
    hungry_moon: 'legendary',
    ember_crown: 'common',
    frost_lantern: 'common',
    storm_glass: 'common',
    gilded_scales: 'common',
    iron_root: 'common',
    star_compass: 'rare',
    glass_heart: 'rare',
    mourning_veil: 'rare',
    ink_well: 'rare',
    shattered_halo: 'rare',
    moon_mirror: 'epic',
    black_candle: 'epic',
    pilgrims_bell: 'epic',
    comet_dust: 'legendary',
  },
};
