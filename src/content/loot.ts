import type { LootTable } from '@/run/definitions';

/**
 * What the act 1 reliquaries may hold, and how rare each item is (GDD §6). The starting
 * towers are common; the others climb with their power.
 */
export const LOOT: LootTable = {
  towers: {
    penitent_lantern: 'common',
    frost_vigil: 'common',
    votive_rod: 'common',
    pale_moon_wolf: 'rare',
    wind_harp: 'rare',
    thunderbird: 'rare',
    ice_lancer: 'rare',
    crowned_salamander: 'epic',
    censer: 'epic',
    drowned_sun_eye: 'legendary',
    frozen_bell: 'epic',
    boreal_mirror: 'epic',
    comet_maker: 'epic',
    storm_drum: 'rare',
    tempest_bow: 'rare',
  },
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
